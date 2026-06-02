import styles from './ChartPanel.module.css';

export default function ChartPanel({ title, chartType, onChartTypeChange, children }) {
  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h2>{title}</h2>
        <select
          value={chartType}
          onChange={(e) => onChartTypeChange(e.target.value)}
          aria-label={`${title} chart type`}
        >
          <option value="bar">Bar</option>
          <option value="line">Line</option>
          <option value="pie">Pie</option>
        </select>
      </div>
      <div className={styles.chart}>{children}</div>
    </section>
  );
}
