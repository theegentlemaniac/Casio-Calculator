import { createCalculator } from './calculator.js';
var fab = document.getElementById('fab');
var calc = createCalculator(document.getElementById('casio'), {
  onClose: function () { calc.hide(); fab.style.display = 'block'; }
});
function open() { calc.show(); fab.style.display = 'none'; }
document.getElementById('showBtn').onclick = open;
fab.onclick = open;
