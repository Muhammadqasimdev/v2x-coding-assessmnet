import styles from './TrafficTable.module.css';

export default function TrafficTable({ records, onEdit, onDelete }) {
  if (!records.length) {
    return <p className={styles.empty}>No traffic records yet.</p>;
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Country</th>
            <th>Vehicle</th>
            <th>Count</th>
            <th>Recorded</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td>{record.country}</td>
              <td>{record.vehicle_type}</td>
              <td>{record.count}</td>
              <td>{new Date(record.recorded_at).toLocaleString()}</td>
              <td className={styles.actions}>
                <button type="button" onClick={() => onEdit(record)}>
                  Edit
                </button>
                <button type="button" className={styles.danger} onClick={() => onDelete(record.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
