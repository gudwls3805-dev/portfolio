const account = 'gudwls3805-dev';
const themeButton = document.querySelector('#theme');
const moon = themeButton.innerHTML;
const menu = document.querySelector('#menu');
const hamburger = document.querySelector('#hamburger');
const header = document.querySelector('header');
const topButton = document.querySelector('#top');
const links = document.querySelectorAll('#menu a');
const sections = document.querySelectorAll('main section');
const projects = document.querySelector('#repos');
const filters = document.querySelector('#filters');
const form = document.querySelector('form');
const result = document.querySelector('#result');

const state = {
  theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  status: 'loading',
  repos: [],
  language: '전체',
  errors: {}
};

// 저장된 설정을 시스템 기본값보다 먼저 적용한다.
try {
  state.theme = localStorage.getItem('theme') || state.theme;
} catch {
  // 브라우저가 저장소 접근을 제한하면 현재 페이지에서만 전환한다.
}
function renderTheme() {
  document.documentElement.dataset.theme = state.theme;
  const dark = state.theme === 'dark';
  themeButton.setAttribute('aria-pressed', dark);
  themeButton.innerHTML = dark ? '☀' : moon;
}
themeButton.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  renderTheme();
  try {
    localStorage.setItem('theme', state.theme);
  } catch {
    console.warn('테마 설정을 저장하지 못했습니다.');
  }
});
renderTheme();

function setMenu(open) {
  menu.classList.toggle('active', open);
  hamburger.setAttribute('aria-expanded', open);
  hamburger.textContent = open ? '×' : '☰';
}
hamburger.addEventListener('click', () => setMenu(!menu.classList.contains('active')));
document.addEventListener('click', event => {
  if (!hamburger.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('active')) {
    setMenu(false);
    hamburger.focus();
  }
});

function renderScroll() {
  if (scrollY >= 60) header.classList.add('scrolled');
  else header.classList.remove('scrolled');
  topButton.hidden = scrollY < 300;
  let active = 'home';
  sections.forEach(section => {
    if (section.getBoundingClientRect().top <= header.offsetHeight + 50) active = section.id;
  });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) active = 'contact';
  links.forEach(link => {
    if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', renderScroll, {passive:true});
topButton.addEventListener('click', () => window.scrollTo({top:0}));
renderScroll();

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.intersectionRatio >= 0.2) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, {threshold:0.2});
document.querySelectorAll('.reveal').forEach(item => observer.observe(item));

// 저장소 설명에 HTML 기호가 있어도 텍스트로 표시한다.
function escapeText(value) {
  const element = document.createElement('span');
  element.textContent = value;
  return element.innerHTML;
}
function repoCard({name, description, language, stargazers_count: stars}) {
  return `<article class="card">
    <h3><a href="https://github.com/${account}/${encodeURIComponent(name)}">${escapeText(name)} ↗</a></h3>
    <p>${escapeText(description || '등록된 설명이 없습니다.')}</p>
    <div class="meta">● ${escapeText(language || '기타')} · ★ ${stars}</div>
  </article>`;
}
function renderProjects() {
  filters.replaceChildren();
  if (state.status === 'loading') {
    projects.textContent = '프로젝트 로딩 중...';
  } else if (state.status === 'error') {
    projects.innerHTML = '<div>프로젝트를 불러올 수 없습니다. <button class="btn" id="retry">다시 시도</button></div>';
    document.querySelector('#retry').addEventListener('click', loadProjects);
  } else if (state.status === 'empty') {
    projects.textContent = '표시할 프로젝트가 없습니다.';
  } else {
    const languages = new Set(state.repos.map(repo => repo.language || '기타'));
    ['전체', ...languages].forEach(language => {
      const button = document.createElement('button');
      button.textContent = language;
      button.setAttribute('aria-pressed', state.language === language);
      button.addEventListener('click', () => {
        state.language = language;
        renderProjects();
        filters.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      });
      filters.append(button);
    });
    const selected = state.repos.filter(repo =>
      state.language === '전체' || (repo.language || '기타') === state.language
    );
    projects.innerHTML = selected.map(repoCard).join('');
  }
}
async function loadProjects() {
  state.status = 'loading';
  renderProjects();
  try {
    const response = await fetch(`https://api.github.com/users/${account}/repos?sort=updated&per_page=100`,
      {signal: AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
    state.repos = await response.json();
    state.status = state.repos.length ? 'success' : 'empty';
  } catch (error) {
    console.warn(error);
    state.status = 'error';
  }
  renderProjects();
  renderScroll();
}
loadProjects();

function validate(field) {
  const {id, value} = field;
  let error = '';
  if (!value.trim()) error = '필수 입력 항목입니다.';
  else if (id === 'email' && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    error = '이메일 형식을 확인해 주세요. 예) hello@example.com';
  }
  state.errors[id] = error;
  document.querySelector(`#${id}-error`).textContent = state.errors[id];
  field.setAttribute('aria-invalid', Boolean(error));
}
const notice = result.textContent;
const fields = form.querySelectorAll('input, textarea');
fields.forEach(field => field.addEventListener('input', () => {
  result.textContent = notice;
  validate(field);
}));
form.addEventListener('submit', event => {
  event.preventDefault();
  fields.forEach(validate);
  if (Object.values(state.errors).some(Boolean)) {
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }
  result.textContent = '제출에 성공했습니다! 연습용 폼이라 실제 이메일은 발송되지 않았습니다.';
  form.reset();
});
