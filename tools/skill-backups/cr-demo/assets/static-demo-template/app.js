const config = window.DEMO_CONFIG;
const app = document.querySelector("#app");
const state = { view: "home", source: null };

function go(view, source = state.source) {
  state.view = view;
  state.source = source;
  render();
}

function homeView() {
  return `<section class="page"><header><strong>${config.brand.name}</strong><button data-home aria-label="返回首页">⌂</button></header><main><h1>选择体验</h1><div class="entry-grid">${config.entries.map(item => `<button class="entry" data-entry="${item.id}"><strong>${item.title}</strong><span>${item.description}</span></button>`).join("")}</div></main></section>`;
}

function flowView() {
  return `<section class="page"><header><button data-home aria-label="返回首页">⌂</button><strong>演示流程</strong></header><main><p class="demo-label">演示数据</p><h1>替换为完整业务流程</h1><button class="primary" data-home>结束体验</button></main></section>`;
}

function render() {
  app.innerHTML = state.view === "home" ? homeView() : flowView();
  document.querySelectorAll("[data-home]").forEach(button => button.onclick = () => go("home", null));
  document.querySelectorAll("[data-entry]").forEach(button => button.onclick = () => go("flow", button.dataset.entry));
}

render();
