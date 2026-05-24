import * as ROSLIB from 'roslib';
import Chart from 'chart.js/auto';

const maxDataPoints = 60;
const charts: Record<string, Chart> = {};

// Initialize chart with specific line color
function initChart(canvasId: string, lineColor: string): Chart {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
  return new Chart(canvas, {
    type: 'line',
    data: {
      labels: Array(maxDataPoints).fill(''),
      datasets: [{
        data: Array(maxDataPoints).fill(null),
        borderColor: lineColor,
        borderWidth: 2,
        tension: 0.3,
        pointRadius: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      scales: {
        x: { display: false },
        y: { display: true, grid: { color: '#333' }, ticks: { color: '#aaa' } }
      },
      plugins: { legend: { display: false } }
    }
  });
}

// Instantiate the 4 charts
charts.hr_ti = initChart('chart_hr_ti', '#ff3366');
charts.hr_ss = initChart('chart_hr_ss', '#ff9933');
charts.br_ti = initChart('chart_br_ti', '#33ccff');
charts.br_ss = initChart('chart_br_ss', '#33ff99');

// Add point to chart and shift old data
function pushData(chart: Chart, value: number): void {
  const dataArray = chart.data.datasets[0].data as (number | null)[];
  dataArray.push(value);
  if (dataArray.length > maxDataPoints) {
    dataArray.shift();
  }
  chart.update();
}

let ros: ROSLIB.Ros | null = null;

// Connect to ROS
function connectROS(): void {
  const urlInput = document.getElementById('ws_url') as HTMLInputElement;
  const statusEl = document.getElementById('status') as HTMLElement;
  
  if (ros) ros.close();

  ros = new ROSLIB.Ros({ url: urlInput.value });

  ros.on('connection', () => {
    statusEl.innerText = 'Connected';
    statusEl.style.color = '#00ff00';
  });

  ros.on('error', (error: any) => {
    statusEl.innerText = 'Error (Check Console)';
    statusEl.style.color = '#ff0000';
    console.error('ROS Connection Error:', error);
  });

  ros.on('close', () => {
    statusEl.innerText = 'Disconnected';
    statusEl.style.color = '#ff9900';
  });

  const subscribeTopic = (topicName: string, htmlId: string, chartObj: Chart): void => {
    if (!ros) return;
    const listener = new ROSLIB.Topic({
      ros: ros,
      name: topicName,
      messageType: 'std_msgs/Float32' // Verify your actual message type here
    });

    listener.subscribe((message: any) => {
      const el = document.getElementById(htmlId);
      if (el) el.innerText = parseFloat(message.data).toFixed(1);
      pushData(chartObj, parseFloat(message.data));
    });
  };

  subscribeTopic('/heart_rate_mmwave_ti', 'val_hr_ti', charts.hr_ti);
  subscribeTopic('/heart_rate_mmwave_ss', 'val_hr_ss', charts.hr_ss);
  subscribeTopic('/breath_rate_mmwave_ti', 'val_br_ti', charts.br_ti);
  subscribeTopic('/breath_rate_mmwave_ss', 'val_br_ss', charts.br_ss);
}

// Bind event listener to the button
document.getElementById('connect_btn')?.addEventListener('click', connectROS);