import { useCallback, useEffect, useState } from 'react';
import {
  createTrafficRecord,
  deleteTrafficRecord,
  getCountryTraffic,
  getTrafficRecords,
  getVehicleTypeTraffic,
  updateTrafficRecord,
} from '../api/traffic';
import ChartPanel from './ChartPanel';
import TrafficChart from './TrafficChart';
import TrafficForm from './TrafficForm';
import TrafficTable from './TrafficTable';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const [records, setRecords] = useState([]);
  const [countryData, setCountryData] = useState([]);
  const [vehicleData, setVehicleData] = useState([]);
  const [countryChartType, setCountryChartType] = useState('bar');
  const [vehicleChartType, setVehicleChartType] = useState('pie');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingRecord, setEditingRecord] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [allRecords, countries, vehicles] = await Promise.all([
        getTrafficRecords(),
        getCountryTraffic(),
        getVehicleTypeTraffic(),
      ]);
      setRecords(allRecords);
      setCountryData(countries.map((row) => ({ country: row.country, total: row.total })));
      setVehicleData(
        vehicles.map((row) => ({ vehicle_type: row.vehicle_type, total: row.total }))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSubmit(payload, id) {
    if (id) {
      await updateTrafficRecord(id, payload);
    } else {
      await createTrafficRecord(payload);
    }
    setEditingRecord(null);
    await loadData();
  }

  async function handleDelete(id) {
    await deleteTrafficRecord(id);
    if (editingRecord?.id === id) {
      setEditingRecord(null);
    }
    await loadData();
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Traffic Dashboard</h1>
          <p>Country and vehicle type traffic overview</p>
        </div>
        <button type="button" onClick={loadData} disabled={loading}>
          Refresh
        </button>
      </header>

      {loading && <p className={styles.status}>Loading traffic data...</p>}
      {!loading && error && <p className={styles.error}>{error}</p>}

      {!loading && !error && (
        <>
          <div className={styles.charts}>
            <ChartPanel
              title="Country-wise Traffic"
              chartType={countryChartType}
              onChartTypeChange={setCountryChartType}
            >
              <TrafficChart
                data={countryData}
                nameKey="country"
                valueKey="total"
                chartType={countryChartType}
              />
            </ChartPanel>
            <ChartPanel
              title="Vehicle Type Distribution"
              chartType={vehicleChartType}
              onChartTypeChange={setVehicleChartType}
            >
              <TrafficChart
                data={vehicleData}
                nameKey="vehicle_type"
                valueKey="total"
                chartType={vehicleChartType}
              />
            </ChartPanel>
          </div>

          <div className={styles.manage}>
            <TrafficForm
              onSubmit={handleSubmit}
              editingRecord={editingRecord}
              onCancelEdit={() => setEditingRecord(null)}
            />
            <section className={styles.tableSection}>
              <h2>Traffic Records</h2>
              <TrafficTable
                records={records}
                onEdit={setEditingRecord}
                onDelete={handleDelete}
              />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
