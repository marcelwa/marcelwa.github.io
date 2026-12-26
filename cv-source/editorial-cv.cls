\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{editorial-cv}[2026/12/26 Print layout for the academic site]
\LoadClass[a4paper,10pt]{article}
\RequirePackage[margin=17mm,top=21mm,bottom=19mm,headheight=17pt,headsep=13pt,footskip=27pt]{geometry}
\RequirePackage{fontspec,xcolor,enumitem,needspace,fancyhdr,multicol,etoolbox}
\RequirePackage{accsupp}
\RequirePackage[pdfusetitle]{hyperref}
\defaultfontfeatures{Ligatures=TeX}
\setmainfont{SourceSans3-Regular.otf}[
  ItalicFont=SourceSans3-RegularIt.otf,
  BoldFont=SourceSans3-Semibold.otf,
  BoldItalicFont=SourceSans3-SemiboldIt.otf]
\newfontfamily\displayfont{SourceSerif4-Semibold.otf}[
  ItalicFont=SourceSerif4-SemiboldIt.otf]
% Match _sass/_editorial.scss on uncoated white paper.
\definecolor{ink}{HTML}{162F39}
\definecolor{body}{HTML}{283C45}
\definecolor{accent}{HTML}{006F70}
\definecolor{muted}{HTML}{54676E}
\definecolor{hairline}{HTML}{D3DDDB}
\hypersetup{colorlinks,allcolors=accent,bookmarksopen=true,bookmarksopenlevel=0}
\urlstyle{same}
\setlength{\parindent}{0pt}
\raggedbottom
\AtBeginDocument{\color{body}}
\newcommand{\cvname}{\@author}
% Use the site's Font Awesome 6 glyphs. Each text label supplies the link name.
% XeTeX probes for a space when loading fonts. These two contain only icons.
\begingroup
  \tracinglostchars=0
  \global\font\solidicons="[../assets/webfonts/fa-solid-900.ttf]" at 10pt
  \global\font\brandicons="[../assets/webfonts/fa-brands-400.ttf]" at 10pt
\endgroup
\newcommand{\contactlink}[4][\brandicons]{%
  \href{#3}{%
    \makebox[1.1em]{%
      \BeginAccSupp{ActualText={}}%
      #1\XeTeXglyph\XeTeXglyphindex "#2"%
      \EndAccSupp{}}%
    \hspace{.4em}#4}}
\pagestyle{fancy}
\fancyhf{}
\fancyhead[L]{{\displayfont\itshape\color{accent}\large MW}%
  \ifnum\value{page}>1\quad{\small\color{ink}\@author}\fi}
\fancyhead[R]{\displayfont\color{ink}\@title}
\fancyfoot[L]{\small\color{muted}\today}
\fancyfoot[R]{\small\color{ink}\thepage\enspace/\enspace\pageref*{LastPage}}
\renewcommand{\headrule}{\color{hairline}\hrule height .5pt}
\renewcommand{\footrule}{\color{hairline}\hrule height .5pt}
\RequirePackage{lastpage}

\newcommand{\cvsection}[1]{%
  \par\Needspace{100pt}\addvspace{13pt}%
  \stepcounter{section}\pdfbookmark[1]{#1}{section.\thesection}%
  \ifdim\pagetotal>0pt
    {\color{hairline}\hrule height .55pt}\nobreak\vspace{7pt}%
  \fi
  {\displayfont\color{ink}\fontsize{17}{20}\selectfont #1\par}\nobreak\vspace{2pt}}
\newcommand{\cvsubsection}[1]{%
  \par\Needspace{65pt}\addvspace{8pt}%
  \stepcounter{subsection}\pdfbookmark[2]{#1}{subsection.\thesection.\thesubsection}%
  {\displayfont\color{ink}\fontsize{12}{15}\selectfont #1\par}\nobreak\vspace{4pt}}

\newenvironment{cventries}{\par}{\par}
\newenvironment{cvhonors}{\par}{\par}
\newenvironment{cvparagraph}{\par\raggedright}{\par}
\setlist[itemize]{label={\raisebox{.25ex}{\color{muted}\rule{2.6pt}{2.6pt}}},
  leftmargin=1.2em,topsep=2pt,parsep=0pt,partopsep=0pt,itemsep=.5pt}
\newenvironment{cvitems}{\begin{itemize}}{\end{itemize}}
\setlength{\multicolsep}{3pt}

% Keep each date, entry and its list together across page breaks.
\newlength{\datewidth}
\setlength{\datewidth}{30mm}
\newcommand{\datedrow}[2]{%
  \par\noindent
  \begin{minipage}[t]{\dimexpr\datewidth-3mm}
    \raggedright\color{accent}\bfseries #1
  \end{minipage}\hspace{3mm}%
  \begin{minipage}[t]{\dimexpr\linewidth-\datewidth}
    \raggedright #2
  \end{minipage}\par}
\newcommand{\cventry}[5]{%
  \addvspace{8pt}\datedrow{#4}{%
    {\large\bfseries\color{ink}#1}%
    \ifblank{#2}{}{\ifblank{#3}{, #2}{\par{\color{muted}#2\quad\mbox{#3}}}}\par
    #5}}
\newcommand{\cvhonor}[4]{%
  \addvspace{4pt}\datedrow{#4}{%
    {\bfseries\color{ink}#1}, #2\ifblank{#3}{}{\quad\mbox{\color{muted}#3}}}}

\newcommand{\cvproject}[5]{%
  \addvspace{14pt}\datedrow{#4}{%
    {\large\bfseries\color{ink}#2\par}%
    {\color{muted}#1\par}#3\par
    #5}}

\newcommand{\cvthesis}[4]{%
  \addvspace{6pt}\datedrow{#4}{%
    \textbf{\color{ink}#1}\quad{\color{muted}#3}\par #2}}
