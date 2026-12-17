(() => {
  const growth = document.getElementById('growth');
  const stage = document.querySelector('.bond-stage');
  const stageName = document.getElementById('form-stage');
  const formName = document.getElementById('form-name');
  growth.addEventListener('input', () => {
    const progress = Number(growth.value) / 100;
    stage.style.setProperty('--growth', progress);
    const adult = progress >= .5;
    const name = adult ? 'Azultor' : 'Azulim';
    const form = adult ? 'Forma adulta' : 'Forma bebê';
    if (formName.textContent !== name) {
      stageName.textContent = form;
      formName.textContent = name;
    }
    growth.setAttribute('aria-valuetext', `${name}, ${form.toLowerCase()}`);
  });

  const menuToggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('menu');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'false' && menu.contains(document.activeElement)) {
      menuToggle.focus();
    }
  });
})();
