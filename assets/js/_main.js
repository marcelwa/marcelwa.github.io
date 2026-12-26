/* ==========================================================================
   Various functions that we want to use within the template
   ========================================================================== */

/*jslint es6 */
'use strict';

// Constants for CDNs
const PLOTLY_URL = "https://cdn.jsdelivr.net/npm/plotly.js@3.6.0/dist/plotly.min.js";
const MERMAID_URL = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";

// Use light mode unless the visitor has explicitly chosen dark mode.
function determineComputedTheme() {
  return localStorage.getItem("theme") === "dark" ? "dark" : "light";
}

// Set the theme on page load or when explicitly called.
function setTheme(theme) {
  const use_theme = theme || determineComputedTheme();

  if (use_theme === "dark") {
    $("html").attr("data-theme", "dark");
  } else if (use_theme === "light") {
    $("html").removeAttr("data-theme");
  }
}

// Toggle the theme manually
function toggleTheme() {
  const current_theme = $("html").attr("data-theme");
  const new_theme = current_theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", new_theme);
  setTheme(new_theme);
  redrawPlotly();
}

// Defer the loading of Mermaid to only if there is a field on the page to be rendered
let mermaidElements = document.querySelectorAll("pre>code.language-mermaid");
if (mermaidElements.length > 0) {
  document.addEventListener("readystatechange", function() {
    // Append the Mermaid module to the DOM
    const moduleScript = document.createElement('script');
    moduleScript.type = 'module';
    moduleScript.textContent = `
      import mermaid from '${MERMAID_URL}';
      mermaid.initialize({startOnLoad:true, theme:'default'});
      await mermaid.run({querySelector:'code.language-mermaid'});
    `;
    document.body.appendChild(moduleScript);
  });
}

/* ==========================================================================
   Plotly integration script so that Markdown codeblocks will be rendered
   ========================================================================== */

// Read the Plotly data from the code block, hide it, and render the chart as new node. This allows for the
// JSON data to be retrieve when the theme is switched. The listener should only be added if the data is
// actually present on the page.
//
// NOTE that plotlyDarkLayout and plotlyLightLayout will be exposed in the minimized file
let plotlyElements = document.querySelectorAll("pre>code.language-plotly");
if (plotlyElements.length > 0) {
  document.addEventListener("readystatechange", function() {
    // Return if not ready
    if (document.readyState !== "complete") {
      return;
    }

    // Prepare to load Plotly from the CDN
    const script = document.createElement('script');
    script.src = PLOTLY_URL;
    script.async = true;

    // Once loaded, update the page elements to work with it
    script.onload = function() {
      plotlyElements.forEach(function(elem) {
        // Parse the Plotly JSON data and hide it
        let jsonData = JSON.parse(elem.textContent);
        elem.parentElement.classList.add("hidden");

        // Add the Plotly node
        let chartElement = document.createElement("div");
        elem.parentElement.after(chartElement);

        // Set the theme for the plot and render it
        const theme = (determineComputedTheme() === "dark") ? plotlyDarkLayout : plotlyLightLayout;
        if (jsonData.layout) {
          jsonData.layout.template = (jsonData.layout.template) ? { ...theme, ...jsonData.layout.template } : theme;
        } else {
          jsonData.layout = { template: theme };
        }
        Plotly.react(chartElement, jsonData.data, jsonData.layout);
      });
    }

    // Add the script to the document
    document.head.appendChild(script);
  });
}

function redrawPlotly() {
  plotlyElements.forEach(function(elem) {
    // Parse the Plotly JSON data
    let jsonData = JSON.parse(elem.textContent);

    // Get the Plotly node
    let chartElement = $(elem).parent().next().get(0);

    // Set the theme for the plot and render it
    const theme = (determineComputedTheme() === "dark") ? plotlyDarkLayout : plotlyLightLayout;
    if (jsonData.layout) {
      jsonData.layout.template = (jsonData.layout.template) ? { ...theme, ...jsonData.layout.template } : theme;
    } else {
      jsonData.layout = { template: theme };
    }
    Plotly.react(chartElement, jsonData.data, jsonData.layout);
  });
}

/* ==========================================================================
   Actions that should occur when the page has been fully loaded
   ========================================================================== */

$(document).ready(function () {
  // Kramdown supplies the permalink; move it after the heading when scripts run.
  document.querySelectorAll(":is(.page__content, .archive) :is(h1, h2, h3, h4, h5, h6)[id]").forEach(heading => {
    const link = heading.firstElementChild;
    if (link && link.matches("a[href^='#']:empty") && link.getAttribute("href") === "#" + heading.id) {
      link.classList.add("heading-permalink");
      link.setAttribute("aria-label", "Permalink");
      heading.appendChild(link);
    }
  });

  setTheme();

  // Enable the theme toggle
  $('#theme-toggle').on('click', toggleTheme);

  // Follow menu drop down
  $(".author__urls-wrapper button").on("click", function () {
    $(".author__urls").fadeToggle("fast", function () { });
    $(".author__urls-wrapper button").toggleClass("open");
  });

  // Restore the follow menu if toggled on a window resize
  jQuery(window).on('resize', function () {
    if ($('.author__urls.social-icons').css('display') == 'none' && $(window).width() >= scssLarge) {
      $(".author__urls").css('display', 'block')
    }
  });

});

// Keep all entries available in the HTML, including to readers without JavaScript.
const filters = document.querySelector('.paper-filters');
if (filters) {
  const [query, year, type, reset] = filters.children;
  const status = document.querySelector('.result-count');
  const sections = [...document.querySelectorAll('.paper-year')];
  const papers = [...document.querySelectorAll('.paper-year article')].map(element => ({
    element,
    year: element.closest('.paper-year').dataset.year,
    text: element.textContent.toLowerCase().replace(/\s+/g, ' ')
  }));

  function filterPapers() {
    const words = query.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for (const paper of papers) {
      const match = (!year.value || year.value === paper.year)
        && (!type.value || type.value === paper.element.dataset.type)
        && words.every(word => paper.text.includes(word));
      paper.element.hidden = !match;
      if (match) count++;
    }
    for (const section of sections) {
      section.hidden = !section.querySelector('article:not([hidden])');
    }
    reset.disabled = !(query.value || year.value || type.value);
    status.textContent = reset.disabled ? '' : count === 0 ? 'No matching publications.'
      : count + (count === 1 ? ' publication' : ' publications');
  }
  filters.hidden = false;
  filters.addEventListener('input', filterPapers);
  reset.addEventListener('click', () => {
    query.value = year.value = type.value = '';
    document.querySelectorAll('.paper-year details[open]').forEach(item => item.open = false);
    filterPapers();
    query.focus();
  });
  window.addEventListener('pageshow', filterPapers);
}

const contents = document.querySelector('.curriculum .contents');
if (contents) {
  const headings = [...document.querySelectorAll('.cv-text > h2[id]')];
  const links = headings.map(heading => {
    const link = document.createElement('a');
    link.href = '#' + heading.id;
    link.textContent = heading.textContent;
    contents.append(link);
    return link;
  });
  contents.hidden = false;
  for (const heading of headings) {
    const list = heading.nextElementSibling;
    if (!list?.matches('ul') || list.children.length < 12) continue;
    list.id = heading.id + '-entries';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.setAttribute('aria-controls', list.id);
    toggle.setAttribute('aria-expanded', 'true');
    toggle.textContent = 'Collapse list';
    toggle.addEventListener('click', () => {
      list.hidden = !list.hidden;
      toggle.setAttribute('aria-expanded', !list.hidden);
      toggle.textContent = list.hidden ? 'Show all ' + list.children.length + ' entries' : 'Collapse list';
    });
    heading.after(toggle);
  }
  function showSection() {
    const index = headings.findLastIndex(heading => heading.getBoundingClientRect().top <= 130);
    links.forEach((link, i) => {
      if (i === Math.max(0, index)) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', showSection, {passive: true});
  showSection();
}
