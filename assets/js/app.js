const startScreen = document.querySelector("#startScreen");
    const introScreen = document.querySelector("#introScreen");
    const titleScreen = document.querySelector("#titleScreen");
    const presentScreen = document.querySelector("#presentScreen");
    const loadingScreen = document.querySelector("#loadingScreen");
    const documentScreen = document.querySelector("#documentScreen");
    const startButton = document.querySelector("#startButton");
    const introLockup = document.querySelector("#introLockup");
    const projectTitle = document.querySelector("#projectTitle");
    const presentTitle = document.querySelector("#presentTitle");
    const projectReadme = document.querySelector("#projectReadme");
    const notebookSections = document.querySelector("#notebookSections");
    const sidebarToggle = document.querySelector("#sidebarToggle");
    const notesTab = document.querySelector("#notesTab");
    const cellsTab = document.querySelector("#cellsTab");
    const sidebarNotes = document.querySelector("#sidebarNotes");
    const sidebarCells = document.querySelector("#sidebarCells");

    const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
    let audioContext;
    let visualizationViewer;
    let visualizationZoom = 1;

    function createElement(tagName, className, text) {
      const element = document.createElement(tagName);
      if (className) {
        element.className = className;
      }
      if (text !== undefined) {
        element.textContent = text;
      }
      return element;
    }

    function setVisualizationZoom(zoom) {
      if (!visualizationViewer) {
        return;
      }

      visualizationZoom = Math.min(Math.max(zoom, 0.55), 3.2);
      const baseWidth = visualizationViewer.baseWidth || visualizationViewer.image.naturalWidth || 900;
      visualizationViewer.image.style.width = `${Math.round(baseWidth * visualizationZoom)}px`;
      visualizationViewer.image.style.transform = "none";
      visualizationViewer.zoomLabel.textContent = `${Math.round(visualizationZoom * 100)}%`;
    }

    function closeVisualizationViewer() {
      if (!visualizationViewer) {
        return;
      }

      visualizationViewer.root.classList.remove("is-open");
      visualizationViewer.root.setAttribute("aria-hidden", "true");
    }

    function createVisualizationViewer() {
      if (visualizationViewer) {
        return visualizationViewer;
      }

      const root = createElement("div", "viz-viewer");
      root.setAttribute("aria-hidden", "true");
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-label", "Interactive visualization preview");

      const toolbar = createElement("div", "viz-toolbar");
      const title = createElement("div", "viz-title", "Visualization");
      const controls = createElement("div", "viz-controls");
      const zoomOut = createElement("button", "viz-tool", "-");
      const zoomLabel = createElement("button", "viz-tool", "100%");
      const zoomIn = createElement("button", "viz-tool", "+");
      const reset = createElement("button", "viz-tool", "Reset");
      const close = createElement("button", "viz-tool", "Close");

      [zoomOut, zoomLabel, zoomIn, reset, close].forEach((button) => {
        button.type = "button";
      });

      controls.append(zoomOut, zoomLabel, zoomIn, reset, close);
      toolbar.append(title, controls);

      const stage = createElement("div", "viz-stage");
      const image = createElement("img");
      image.alt = "Interactive visualization";
      stage.append(image);
      root.append(toolbar, stage);
      document.body.append(root);

      zoomOut.addEventListener("click", () => setVisualizationZoom(visualizationZoom - 0.2));
      zoomIn.addEventListener("click", () => setVisualizationZoom(visualizationZoom + 0.2));
      reset.addEventListener("click", () => setVisualizationZoom(1));
      zoomLabel.addEventListener("click", () => setVisualizationZoom(1));
      close.addEventListener("click", closeVisualizationViewer);
      root.addEventListener("click", (event) => {
        if (event.target === stage) {
          closeVisualizationViewer();
        }
      });
      stage.addEventListener("wheel", (event) => {
        if (!event.ctrlKey && !event.metaKey) {
          return;
        }

        event.preventDefault();
        setVisualizationZoom(visualizationZoom + (event.deltaY < 0 ? 0.16 : -0.16));
      }, { passive: false });

      let dragStart = null;
      stage.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) {
          return;
        }

        dragStart = {
          x: event.clientX,
          y: event.clientY,
          left: stage.scrollLeft,
          top: stage.scrollTop,
        };
        stage.classList.add("is-dragging");
        stage.setPointerCapture(event.pointerId);
      });
      stage.addEventListener("pointermove", (event) => {
        if (!dragStart) {
          return;
        }

        stage.scrollLeft = dragStart.left - (event.clientX - dragStart.x);
        stage.scrollTop = dragStart.top - (event.clientY - dragStart.y);
      });
      stage.addEventListener("pointerup", (event) => {
        dragStart = null;
        stage.classList.remove("is-dragging");
        if (stage.hasPointerCapture(event.pointerId)) {
          stage.releasePointerCapture(event.pointerId);
        }
      });

      visualizationViewer = { root, title, stage, image, zoomLabel };
      return visualizationViewer;
    }

    function openVisualizationViewer(src, alt) {
      const viewer = createVisualizationViewer();
      viewer.baseWidth = null;
      viewer.image.alt = alt;
      viewer.title.textContent = alt;
      viewer.image.onload = () => {
        const stageWidth = Math.max(viewer.stage.clientWidth - 36, 320);
        viewer.baseWidth = Math.min(viewer.image.naturalWidth || stageWidth, stageWidth, 1180);
        setVisualizationZoom(1);
      };
      viewer.image.src = src;
      viewer.stage.scrollLeft = 0;
      viewer.stage.scrollTop = 0;
      viewer.root.classList.add("is-open");
      viewer.root.setAttribute("aria-hidden", "false");
      setVisualizationZoom(1);
    }

    function formatBytes(bytes) {
      if (!Number.isFinite(bytes)) {
        return "";
      }

      const units = ["B", "KB", "MB", "GB"];
      let value = bytes;
      let unitIndex = 0;
      while (value >= 1024 && unitIndex < units.length - 1) {
        value /= 1024;
        unitIndex += 1;
      }
      return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
    }

    function displayLabel(text) {
      return String(text || "").replaceAll("DM_Project.ipynb", "Task_1");
    }

    function slugifyId(text) {
      return String(text || "section")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "section";
    }

    function jumpToId(targetId) {
      if (targetId === "projectReadme") {
        showHome();
      } else if (targetId.startsWith("notebook-section-") || targetId.startsWith("code-cell-")) {
        showTaskOne();
      }

      const target = document.getElementById(targetId);
      if (!target) {
        return;
      }

      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function showHome() {
      projectReadme.classList.remove("document-view-hidden");
      notebookSections.classList.add("document-view-hidden");
    }

    function showTaskOne() {
      projectReadme.classList.add("document-view-hidden");
      notebookSections.classList.remove("document-view-hidden");
    }

    function createSidebarLink(label, meta, targetId) {
      const button = createElement("button", "sidebar-link");
      button.type = "button";
      const small = createElement("small", "", meta);
      const span = createElement("span", "", label);
      button.append(small, span);
      button.addEventListener("click", () => jumpToId(targetId));
      return button;
    }

    function renderHomePresentation() {
      const readme = window.PROJECT_README;
      if (!projectReadme || !readme) {
        return;
      }

      projectReadme.textContent = "";

      const hero = createElement("article", "home-hero");
      const heroContent = createElement("div", "home-hero-content");
      const bbcLogo = createElement("div", "bbc-watermark");
      ["B", "B", "C"].forEach((letter) => {
        bbcLogo.append(createElement("span", "", letter));
      });
      hero.append(bbcLogo);
      heroContent.append(createElement("p", "home-kicker", "Project Presentation"));
      const title = createElement("h2", "home-title");
      title.innerHTML = "News Website<br />Link Analysis";
      heroContent.append(title);
      heroContent.append(createElement("p", "home-lead", "A data mining project that turns BBC News pages into a web graph, ranks influential articles, and uses BERT-based analysis to understand article content beyond hyperlinks."));
      hero.append(heroContent);
      projectReadme.append(hero);

      if (readme.stats) {
        const stats = createElement("div", "home-stat-grid");
        [
          ["Sections", readme.stats.sections],
          ["Code Cells", readme.stats.codeCells],
          ["Saved Outputs", readme.stats.savedOutputs],
          ["Files", (readme.files || []).length],
        ].forEach(([label, value]) => {
          const stat = createElement("div", "home-stat");
          stat.append(createElement("strong", "", value));
          stat.append(createElement("span", "", label));
          stats.append(stat);
        });
        projectReadme.append(stats);
      }

      projectReadme.append(createElement("h2", "home-section-title", "Project Scope"));
      const taskGrid = createElement("div", "home-task-grid");
      (readme.tasks || []).forEach((task) => {
        const block = createElement("article", "home-task-card");
        block.append(createElement("h3", "", displayLabel(task.name)));
        const list = createElement("ul");
        (task.items || []).forEach((item) => {
          list.append(createElement("li", "", displayLabel(item)));
        });
        block.append(list);
        taskGrid.append(block);
      });
      projectReadme.append(taskGrid);

      projectReadme.append(createElement("h2", "home-section-title", "Workflow"));
      const pipeline = createElement("article", "home-pipeline");
      pipeline.append(createElement("h3", "", "From raw pages to ranked insights"));
      const steps = createElement("ol");
      [
        "Scrape BBC News pages and collect article URLs, titles, content, and hyperlinks.",
        "Clean duplicated or weak rows, then calculate article length and link-count features.",
        "Build a directed article graph where pages are nodes and hyperlinks are edges.",
        "Run PageRank and HITS to identify influential, authority, and hub articles.",
        "Apply BERT classification and clustering to reveal content categories and article groups.",
      ].forEach((step) => steps.append(createElement("li", "", step)));
      pipeline.append(steps);
      projectReadme.append(pipeline);

      projectReadme.append(createElement("h2", "home-section-title", "Presentation Outputs"));
      const outputGrid = createElement("div", "home-output-grid");
      [
        ["Ranked Pages", "PageRank, authority, and hub CSV outputs show the strongest pages in the news network."],
        ["Interactive Visualizations", "Charts and graph images open in an interactive web viewer with zoom and pan controls."],
        ["Clean Data Files", "The project exports cleaned CSV/XLSX datasets that are previewed directly inside the website."],
        ["Notebook Cells", "Task 1 and Task 2 cells are available from the sidebar with explanation, code, and saved output."],
        ["BERT Results", "Task 2 presents text classification and clustering outputs built from article content."],
        ["Final Insight", "The project explains both how information flows through links and how content is structured by topic."],
      ].forEach(([title, body]) => {
        const card = createElement("article", "home-output-card");
        card.append(createElement("h3", "", title));
        card.append(createElement("p", "", body));
        outputGrid.append(card);
      });
      projectReadme.append(outputGrid);
    }

    function setSidebarPanel(panelName) {
      const isNotes = panelName === "notes";
      notesTab.classList.toggle("is-active", isNotes);
      cellsTab.classList.toggle("is-active", !isNotes);
      notesTab.setAttribute("aria-selected", String(isNotes));
      cellsTab.setAttribute("aria-selected", String(!isNotes));
      sidebarNotes.classList.toggle("is-active", isNotes);
      sidebarCells.classList.toggle("is-active", !isNotes);
    }

    function toggleSidebar() {
      const isOpen = documentScreen.classList.toggle("sidebar-open");
      sidebarToggle.setAttribute("aria-expanded", String(isOpen));
    }

    function renderOutput(output, sectionIndex, cellNumber, outputIndex) {
      if (output.type === "image") {
        const src = `data:${output.mime};base64,${output.value}`;
        const alt = `Visualization from section ${sectionIndex}, code cell ${cellNumber}`;
        const card = createElement("div", "visualization-card");
        const preview = createElement("button", "visualization-preview");
        preview.type = "button";
        preview.setAttribute("aria-label", "Open interactive visualization");
        const image = createElement("img", "output-image");
        image.src = src;
        image.alt = alt;
        preview.append(image);
        preview.addEventListener("click", () => openVisualizationViewer(src, alt));

        const actions = createElement("div", "visualization-actions");
        actions.append(createElement("span", "", "Interactive visualization"));
        const button = createElement("button", "visualization-open", "Open viewer");
        button.type = "button";
        button.addEventListener("click", () => openVisualizationViewer(src, alt));
        actions.append(button);
        card.append(preview, actions);
        return card;
      }

      if (output.type === "html") {
        const htmlOutput = createElement("div", "output-html");
        htmlOutput.innerHTML = output.value;
        return htmlOutput;
      }

      if (output.type === "file") {
        const fileOutput = createElement("div", "output-file");
        const header = createElement("div", "file-output-header");
        const titleWrap = createElement("div");
        titleWrap.append(createElement("strong", "", output.name));
        const meta = [
          output.extension,
          formatBytes(output.size),
          output.rows !== null && output.rows !== undefined ? `${output.rows} rows` : "",
          output.columns !== undefined ? `${output.columns} columns` : "",
        ].filter(Boolean).join(" / ");
        titleWrap.append(createElement("span", "", meta || "Generated file"));
        header.append(titleWrap);
        fileOutput.append(header);

        if (output.error) {
          fileOutput.append(createElement("pre", "output-text", output.error));
          return fileOutput;
        }

        if (output.previewHtml) {
          const preview = createElement("div", "file-preview");
          preview.innerHTML = output.previewHtml;
          fileOutput.append(preview);
        }

        return fileOutput;
      }

      const pre = createElement("pre", "output-text");
      pre.textContent = output.value || "";
      if (output.type === "error") {
        pre.setAttribute("aria-label", `Error output ${outputIndex + 1}`);
      }
      return pre;
    }

    function renderNotebookSections() {
      const sections = window.PROJECT_NOTEBOOK_SECTIONS || [];
      if (!notebookSections || !sections.length) {
        return;
      }

      notebookSections.textContent = "";
      const notesList = sidebarNotes.querySelector(".sidebar-list");
      const cellsList = sidebarCells.querySelector(".sidebar-list");

      if (notesList) {
        notesList.textContent = "";
      }

      if (cellsList) {
        cellsList.textContent = "";
      }

      if (notesList) {
        const seenTasks = new Set();
        notesList.append(createSidebarLink("Home", "Presentation", "projectReadme"));
        sections.forEach((section) => {
          if (seenTasks.has(section.taskLabel)) {
            return;
          }
          seenTasks.add(section.taskLabel);
          const taskTargetId = `notebook-section-${section.index}-${slugifyId(section.title)}`;
          notesList.append(createSidebarLink(section.taskLabel, section.taskTitle || "Notebook Cells", taskTargetId));
        });
      }

      sections.forEach((section, sectionIndex) => {
        const sectionId = `notebook-section-${section.index}-${slugifyId(section.title)}`;
        const article = createElement("article", "notebook-card");
        article.id = sectionId;
        const header = createElement("div", "notebook-card-header");
        const titleWrap = createElement("div", "notebook-card-title");
        titleWrap.append(createElement("span", "notebook-index", `${section.index} / Notebook Part`));
        titleWrap.append(createElement("h2", "", section.title));
        header.append(titleWrap);
        header.append(createElement("span", "notebook-cell-count", `${section.cells.length} code cells`));
        article.append(header);

        if (section.explanation) {
          const explanation = createElement("div", "notebook-explanation");
          explanation.innerHTML = section.explanation;
          article.append(explanation);
        }

        const cellsWrap = createElement("div", "notebook-cells");
        section.cells.forEach((cell) => {
          if (!cell.code && !cell.outputs.length) {
            return;
          }

          const cellWrap = createElement("div", "notebook-cell");
          const cellId = `code-cell-${section.index}-${cell.number}`;
          cellWrap.id = cellId;

          if (cell.explanation) {
            const cellExplanation = createElement("div", "cell-explanation");
            cellExplanation.innerHTML = cell.explanation;
            cellWrap.append(cellExplanation);
          }

          const codePanel = createElement("div", "notebook-panel code-panel");
          codePanel.append(createElement("div", "panel-title", `Code Cell ${cell.number}`));
          const pre = createElement("pre");
          const code = createElement("code", "", cell.cleanCode || cell.code || "");
          pre.append(code);
          codePanel.append(pre);
          cellWrap.append(codePanel);

          if (cell.outputs.length) {
            const outputPanel = createElement("div", "notebook-panel output-panel");
            outputPanel.append(createElement("div", "panel-title", "Output"));
            const outputList = createElement("div", "output-list");
            cell.outputs.forEach((output, outputIndex) => {
              outputList.append(renderOutput(output, sectionIndex + 1, cell.number, outputIndex));
            });
            outputPanel.append(outputList);
            cellWrap.append(outputPanel);
          }

          cellsWrap.append(cellWrap);

          if (cellsList) {
            cellsList.append(createSidebarLink(`Code Cell ${cell.number}`, section.title, cellId));
          }
        });

        if (cellsWrap.childElementCount) {
          article.append(cellsWrap);
        }

        notebookSections.append(article);
      });
    }

    function setActive(screen) {
      [startScreen, introScreen, titleScreen, presentScreen, loadingScreen].forEach((item) => {
        item.classList.toggle("is-active", item === screen);
      });
    }

    function initAudio() {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) {
        return;
      }

      audioContext = new AudioEngine();
    }

    function tone(frequency, duration, type = "sine", volume = 0.08, delay = 0) {
      if (!audioContext) {
        return;
      }

      const start = audioContext.currentTime + delay;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.03);
    }

    function whoosh(duration = 0.55, volume = 0.12) {
      if (!audioContext) {
        return;
      }

      const bufferSize = audioContext.sampleRate * duration;
      const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
      const data = buffer.getChannelData(0);

      for (let index = 0; index < bufferSize; index += 1) {
        data[index] = (Math.random() * 2 - 1) * (1 - index / bufferSize);
      }

      const noise = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      noise.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(2600, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioContext.destination);
      noise.start(now);
      noise.stop(now + duration);
    }

    function cinematicHit() {
      tone(90, 0.48, "sine", 0.11);
      tone(180, 0.32, "triangle", 0.06, 0.03);
      whoosh(0.5, 0.055);
    }

    function sparkle() {
      tone(520, 0.16, "triangle", 0.055);
      tone(780, 0.14, "triangle", 0.04, 0.08);
      tone(1040, 0.18, "sine", 0.035, 0.17);
    }

    function loadingTicks() {
      tone(360, 0.07, "square", 0.025);
      tone(460, 0.07, "square", 0.022, 0.22);
      tone(560, 0.07, "square", 0.02, 0.44);
    }

    async function runPresentation() {
      startButton.disabled = true;
      initAudio();

      startScreen.classList.remove("is-active");
      await sleep(500);

      setActive(introScreen);
      cinematicHit();
      await sleep(3600);
      introLockup.classList.add("fade-away");
      whoosh(0.65, 0.08);
      await sleep(900);

      setActive(titleScreen);
      sparkle();
      await sleep(2600);
      projectTitle.classList.add("fade-away");
      whoosh(0.55, 0.07);
      await sleep(820);

      setActive(presentScreen);
      cinematicHit();
      await sleep(2500);
      presentTitle.classList.add("fade-away");
      whoosh(0.55, 0.07);
      await sleep(800);

      setActive(loadingScreen);
      loadingTicks();
      const tickLoop = window.setInterval(loadingTicks, 1250);
      await sleep(4800);
      window.clearInterval(tickLoop);
      whoosh(0.7, 0.09);

      document.body.style.overflow = "auto";
      documentScreen.classList.add("is-active");
      await sleep(100);
      loadingScreen.classList.remove("is-active");
      await sleep(740);
      sparkle();
    }

    renderHomePresentation();
    renderNotebookSections();
    showHome();
    sidebarToggle.addEventListener("click", toggleSidebar);
    notesTab.addEventListener("click", () => setSidebarPanel("notes"));
    cellsTab.addEventListener("click", () => setSidebarPanel("cells"));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeVisualizationViewer();
      }
    });
    startButton.addEventListener("click", runPresentation);
