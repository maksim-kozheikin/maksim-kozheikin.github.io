const params = new URLSearchParams(location.search);
const phone = document.querySelector('.phone');
phone.classList.add('doctor-list-scroll');
if (params.get('view') === 'chip-alignment') {
  const filters = phone.querySelector('.chips');
  const tuning = document.querySelector('.chip-tuning');
  const slider = tuning.querySelector('#chip-offset');
  const readout = tuning.querySelector('output');
  const status = tuning.querySelector('[role="status"]');
  const storageKey = 'smartmed-diagnostics-chip-offset-cap';
  slider.value = params.get('chipOffset') || localStorage.getItem(storageKey) || slider.defaultValue;

  const updateOffset = () => {
    const offset = slider.valueAsNumber;
    filters.style.setProperty('--chip-label-extra-offset', `${offset}px`);
    readout.value = `${offset > 0 ? '+' : ''}${offset.toFixed(1).replace('.', ',')} px`;
    localStorage.setItem(storageKey, slider.value);
    const url = new URL(location.href);
    url.searchParams.set('chipOffset', slider.value);
    history.replaceState(null, '', url);
    status.textContent = '';
  };

  tuning.hidden = false;
  updateOffset();
  slider.addEventListener('input', updateOffset);
  tuning.querySelector('button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = 'Ссылка скопирована';
    } catch {
      status.textContent = 'Скопируйте ссылку из адресной строки';
    }
  });
  window.addEventListener('load', () => { filters.scrollLeft = filters.scrollWidth; }, { once: true });
}

if (params.get('flow') === 'clinic') {
  document.querySelector('.chips .smartmed-chip[aria-pressed="true"] .smartmed-chip-label').textContent = 'Gastroscopy';
  document.querySelector('#zimin-card input[name="flow"]').disabled = false;
}

const dateButtons = [...phone.querySelectorAll('[data-date]')];
const calendarTitle = phone.querySelector('.calendar-header h2');
const bookings = phone.querySelector('.bookings-reveal');
const premium = phone.querySelector('[data-only-september-20]');
const ziminSlots = [...phone.querySelectorAll('#zimin-card form button')].slice(0, 5);
const availability = {
  18: ['09:10', '10:30', '12:10', '15:40', '18:30'],
  20: ['08:45', '11:20', '12:50', '13:20', '20:40']
};
let selectedDay;

function selectDay(day) {
  if (day === selectedDay) return;
  selectedDay = day;
  const isSeptember20 = day === 20;
  calendarTitle.textContent = isSeptember20 ? 'Wednesday, September 20' : 'Monday, September 18';
  bookings.setAttribute('aria-hidden', String(!isSeptember20));
  premium.hidden = !isSeptember20;
  dateButtons.forEach(button => {
    const selected = Number(button.dataset.date) === day;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  ziminSlots.forEach((button, index) => { button.textContent = availability[day][index]; });
  ziminSlots[1].type = isSeptember20 ? 'submit' : 'button';
}

dateButtons.forEach(button => button.addEventListener('click', () => selectDay(Number(button.dataset.date))));
selectDay(params.get('view') === 'slots' ? 20 : 18);
window.selectDiagnosticDay = selectDay;

if (params.get('view') === 'slots') {
  window.addEventListener('load', () => {
    phone.scrollTop = document.querySelector('#zimin-card').offsetTop - 447;
  }, { once: true });
}

const searchButton = document.querySelector('.navigation .filters');
const search = document.querySelector('#doctor-search');
searchButton.addEventListener('click', () => {
  search.hidden = !search.hidden;
  searchButton.setAttribute('aria-expanded', String(!search.hidden));
  if (!search.hidden) search.querySelector('input').focus();
});

window.addEventListener('load', async () => {
  await document.fonts.ready;
  SmartMedAlignment.doctorCards();
}, {once:true});
