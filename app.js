const API = {
  market: "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin",
  chart: "https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=30&interval=daily"
};

const ids = {
  price: document.getElementById("price"),
  change24h: document.getElementById("change24h"),
  marketCap: document.getElementById("marketCap"),
  volume: document.getElementById("volume")
};

let btcChart;

function usd(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

function pct(value) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

async function loadMarketStats() {
  const response = await fetch(API.market);
  if (!response.ok) {
    throw new Error("Ошибка загрузки рынка");
  }

  const [btc] = await response.json();
  ids.price.textContent = usd(btc.current_price);
  ids.marketCap.textContent = usd(btc.market_cap);
  ids.volume.textContent = usd(btc.total_volume);

  const isUp = btc.price_change_percentage_24h >= 0;
  ids.change24h.textContent = `24ч: ${pct(btc.price_change_percentage_24h)}`;
  ids.change24h.className = `sub ${isUp ? "up" : "down"}`;
}

function renderChart(prices) {
  const ctx = document.getElementById("btcChart");
  const labels = prices.map((item) => {
    const date = new Date(item[0]);
    return date.toLocaleDateString("ru-RU", { day: "2-digit", month: "short" });
  });
  const values = prices.map((item) => item[1]);

  btcChart?.destroy();

  btcChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "BTC / USD",
          data: values,
          borderColor: "#3f6f87",
          borderWidth: 3,
          pointRadius: 0,
          tension: 0.25,
          fill: true,
          backgroundColor: "rgba(63, 111, 135, 0.16)"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            font: {
              family: "Cinzel"
            }
          }
        }
      },
      scales: {
        y: {
          ticks: {
            callback: (value) => `$${Math.round(value / 1000)}k`
          }
        }
      }
    }
  });
}

async function loadChart() {
  const response = await fetch(API.chart);
  if (!response.ok) {
    throw new Error("Ошибка загрузки графика");
  }

  const data = await response.json();
  renderChart(data.prices);
}

async function refresh() {
  try {
    await Promise.all([loadMarketStats(), loadChart()]);
  } catch (error) {
    ids.change24h.textContent = "Не удалось обновить данные. Попробуйте позже.";
    ids.change24h.className = "sub down";
  }
}

refresh();
setInterval(refresh, 60_000);
