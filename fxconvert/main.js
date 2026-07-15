const convertBtn = document.getElementById('convert');
const swapBtn = document.getElementById('swap-btn');
const resultEl = document.getElementById('result');
const amountEl = document.getElementById('amount');
const fromEl = document.getElementById('from');
const toEl = document.getElementById('to');

convertBtn.addEventListener('click', convert);

swapBtn.addEventListener('click', () => {
  const temp = fromEl.value;
  fromEl.value = toEl.value;
  toEl.value = temp;

  if (amountEl.value.trim() !== '') {
    convert();
  }
});

async function convert() {
  const amount = parseFloat(amountEl.value);
  const from = fromEl.value;
  const to = toEl.value;

  if (isNaN(amount) || amount < 0) {
    showError('올바른 금액을 입력해주세요.');
    return;
  }

  convertBtn.disabled = true;
  convertBtn.textContent = '변환 중...';

  try {
    const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${from}`);
    if (!response.ok) throw new Error('API 요청 실패');

    const data = await response.json();
    const rate = data.rates[to];
    const converted = (amount * rate).toLocaleString('ko-KR', { maximumFractionDigits: 4 });

    showResult(`${amount.toLocaleString('ko-KR')} ${from} = ${converted} ${to}`);
  } catch {
    showError('환율 정보를 가져오지 못했습니다. 다시 시도해주세요.');
  } finally {
    convertBtn.disabled = false;
    convertBtn.textContent = '변환';
  }
}

function showResult(text) {
  resultEl.textContent = text;
  resultEl.className = 'result';
}

function showError(text) {
  resultEl.textContent = text;
  resultEl.className = 'result error';
}
