<script setup lang="ts">
const metrics = [
  { label: 'Total revenue', value: '$48,820', change: '+12.5%', tone: 'green' },
  { label: 'Total orders', value: '1,248', change: '+8.2%', tone: 'blue' },
  { label: 'Customers', value: '8,642', change: '+5.7%', tone: 'purple' },
  { label: 'Active products', value: '326', change: '+2.4%', tone: 'orange' },
]

const orders = [
  { id: '#1048', customer: 'Sophia Carter', product: 'Wireless Headphones', total: '$249.00', status: 'Completed' },
  { id: '#1047', customer: 'Oliver Smith', product: 'Smart Watch', total: '$189.00', status: 'Processing' },
  { id: '#1046', customer: 'Emma Wilson', product: 'Desk Lamp', total: '$78.50', status: 'Pending' },
  { id: '#1045', customer: 'Noah Brown', product: 'Mechanical Keyboard', total: '$129.00', status: 'Completed' },
]
</script>

<template>
  <div class="page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">Overview</p>
        <h1>Dashboard</h1>
      </div>
    </div>

    <section class="metrics-grid" aria-label="Key metrics">
      <article v-for="metric in metrics" :key="metric.label" class="metric-card">
        <div class="metric-icon" :class="metric.tone"></div>
        <div>
          <p>{{ metric.label }}</p>
          <strong>{{ metric.value }}</strong>
          <span :class="metric.tone">{{ metric.change }} <small>vs last month</small></span>
        </div>
      </article>
    </section>

    <section class="dashboard-grid">
      <article class="panel chart-panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Revenue</p>
            <h2>Sales overview</h2>
          </div>
          <button class="filter-button">Last 7 days⌄</button>
        </div>
        <div class="chart" aria-label="Sales chart">
          <div class="y-labels"><span>$8k</span><span>$6k</span><span>$4k</span><span>$2k</span><span>$0</span></div>
          <div class="bars">
            <div class="bar-group"><span class="bar" style="height: 54%"></span><small>Mon</small></div>
            <div class="bar-group"><span class="bar" style="height: 68%"></span><small>Tue</small></div>
            <div class="bar-group"><span class="bar" style="height: 48%"></span><small>Wed</small></div>
            <div class="bar-group"><span class="bar" style="height: 82%"></span><small>Thu</small></div>
            <div class="bar-group"><span class="bar" style="height: 62%"></span><small>Fri</small></div>
            <div class="bar-group"><span class="bar highlight" style="height: 92%"></span><small>Sat</small></div>
            <div class="bar-group"><span class="bar" style="height: 74%"></span><small>Sun</small></div>
          </div>
        </div>
      </article>

      <article class="panel">
        <div class="panel-heading">
          <div><p class="eyebrow">Traffic</p><h2>Top categories</h2></div>
        </div>
        <div class="category-bars">
          <div><span>Electronics</span><strong>42%</strong><i><b style="width:42%"></b></i></div>
          <div><span>Furniture</span><strong>28%</strong><i><b style="width:28%"></b></i></div>
          <div><span>Accessories</span><strong>18%</strong><i><b style="width:18%"></b></i></div>
          <div><span>Other</span><strong>12%</strong><i><b style="width:12%"></b></i></div>
        </div>
      </article>
    </section>

    <section class="panel table-panel">
      <div class="panel-heading">
        <div><p class="eyebrow">Latest activity</p><h2>Recent orders</h2></div>
        <button class="text-button">View all →</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            <tr v-for="order in orders" :key="order.id">
              <td><strong>{{ order.id }}</strong></td><td>{{ order.customer }}</td><td>{{ order.product }}</td>
              <td><strong>{{ order.total }}</strong></td><td><span class="status" :class="order.status.toLowerCase()">{{ order.status }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
