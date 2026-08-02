/**
 * Convert array of objects to CSV string.
 * @param {Array} data - Array of objects
 * @param {Array} columns - Array of { key, label } for CSV headers
 * @returns {string} CSV formatted string
 */
const toCSV = (data, columns) => {
  if (!data || data.length === 0) {
    return columns.map(c => c.label).join(',') + '\n';
  }

  // Header row
  const header = columns.map(c => `"${c.label}"`).join(',');

  // Data rows
  const rows = data.map(item => {
    return columns.map(col => {
      let value = item[col.key];
      if (value === null || value === undefined) {
        value = '';
      }
      // Escape double quotes and wrap in quotes
      value = String(value).replace(/"/g, '""');
      return `"${value}"`;
    }).join(',');
  });

  return [header, ...rows].join('\n');
};

/**
 * Generate analytics CSV for an event.
 */
const generateAnalyticsCSV = (eventTitle, analytics) => {
  const summaryColumns = [
    { key: 'metric', label: 'Metric' },
    { key: 'value', label: 'Value' }
  ];

  const summaryData = [
    { metric: 'Event', value: eventTitle },
    { metric: 'Total Tickets Sold', value: analytics.totalSold },
    { metric: 'Total Revenue', value: `₹${analytics.totalRevenue}` },
    { metric: 'Total Checked In', value: analytics.totalCheckedIn },
    { metric: 'Check-in Rate', value: `${analytics.checkInRate}%` }
  ];

  let csv = '=== EVENT ANALYTICS REPORT ===\n\n';
  csv += toCSV(summaryData, summaryColumns);

  if (analytics.ticketBreakdown && analytics.ticketBreakdown.length > 0) {
    csv += '\n\n=== TICKET BREAKDOWN ===\n\n';
    const ticketColumns = [
      { key: 'type', label: 'Ticket Type' },
      { key: 'sold', label: 'Sold' },
      { key: 'capacity', label: 'Capacity' },
      { key: 'revenue', label: 'Revenue' }
    ];
    csv += toCSV(analytics.ticketBreakdown, ticketColumns);
  }

  return csv;
};

module.exports = { toCSV, generateAnalyticsCSV };
