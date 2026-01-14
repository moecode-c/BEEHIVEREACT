import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend
} from 'chart.js';
import { ChoroplethController, GeoFeature, ColorScale, ProjectionScale } from 'chartjs-chart-geo';
import * as topojson from 'topojson-client';
import * as iso from 'iso-3166-1';

import { fetchSecurity, type AbuseLog, type SessionLog } from '../api/securityApi';
import './SecurityPage.scss';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  ChoroplethController,
  GeoFeature,
  ColorScale,
  ProjectionScale
);

export default function SecurityPage() {
  const [logs, setLogs] = useState<SessionLog[]>([]);
  const [abuseLogs, setAbuseLogs] = useState<AbuseLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const lineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const lineChartRef = useRef<Chart | null>(null);
  const mapChartRef = useRef<Chart | null>(null);

  // Fetch logs (matches Angular SecurityService.getSecurity -> GET /api/security)
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetchSecurity()
      .then((data) => {
        if (cancelled) return;
        setLogs(data.sessionLogs || []);
        setAbuseLogs(data.abuseLogs || []);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setError(err?.message || 'Failed to load security data');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const sessionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const log of logs) {
      const date = new Date(log.time);
      const day = date.toISOString().split('T')[0];
      counts[day] = (counts[day] || 0) + 1;
    }

    const sortedDays = Object.keys(counts).sort(
      (a, b) => new Date(a).getTime() - new Date(b).getTime()
    );

    return {
      sortedDays,
      counts
    };
  }, [logs]);

  // Line chart
  useEffect(() => {
    const canvas = lineCanvasRef.current;
    if (!canvas) return;

    // destroy previous
    lineChartRef.current?.destroy();
    lineChartRef.current = null;

    if (logs.length === 0) return;

    const { sortedDays, counts } = sessionCounts;

    lineChartRef.current = new Chart(canvas, {
      type: 'line',
      data: {
        labels: sortedDays,
        datasets: [
          {
            label: 'Sessions per Day',
            data: sortedDays.map((d) => counts[d] || 0),
            borderColor: '#42A5F5',
            tension: 0.4,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'top' }
        },
        scales: {
          x: { title: { display: true, text: 'Date' } },
          y: { title: { display: true, text: 'Sessions' }, beginAtZero: true }
        }
      }
    });

    return () => {
      lineChartRef.current?.destroy();
      lineChartRef.current = null;
    };
  }, [logs, sessionCounts]);

  // Choropleth map
  useEffect(() => {
    const canvas = mapCanvasRef.current;
    if (!canvas) return;

    mapChartRef.current?.destroy();
    mapChartRef.current = null;

    if (abuseLogs.length === 0) return;

    let cancelled = false;

    const run = async () => {
      const world = await fetch('/assets/maps/countries-110m.json').then((r) => r.json());
      if (cancelled) return;

      const countries = topojson.feature(world, world.objects.countries) as any;

      const mappedLogs = abuseLogs.map((log) => {
        const code = log.abuse_country?.trim();
        const isoEntry = code ? iso.whereAlpha2(code) : undefined;
        return {
          country_id: isoEntry?.numeric?.toString(),
          abuse_score: log.abuse_score || 0
        };
      });

      const countryScores: Record<string, number> = {};
      for (const log of mappedLogs) {
        if (!log.country_id) continue;
        countryScores[log.country_id] = (countryScores[log.country_id] || 0) + log.abuse_score;
      }

      const data = countries.features.map((f: any) => ({
        feature: f,
        value: f.id ? countryScores[f.id.toString()] || 0 : 0
      }));

      if (cancelled) return;

      mapChartRef.current = new Chart(canvas, {
        type: 'choropleth' as any,
        data: {
          labels: data.map((d: any) => d.feature.properties?.name || 'Unknown'),
          datasets: [
            {
              label: 'Abuse Score by Country',
              data,
              backgroundColor: (ctx: any) => {
                const val = ctx.raw?.value ?? 0;
                if (!val) return '#2c2c2c';
                const intensity = Math.min(1, val / 1000);
                return `rgba(128,0,128,${0.2 + intensity * 0.8})`;
              },
              borderColor: '#333',
              borderWidth: 0.5
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          aspectRatio: 2,
          scales: {
            projection: {
              type: 'projection',
              projection: 'equalEarth',
              axis: 'x'
            },
            color: {
              type: 'color',
              axis: 'y',
              quantize: 5,
              legend: { position: 'bottom-right' }
            }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx: any) => {
                  const val = ctx.raw?.value ?? 0;
                  const countryName = ctx.raw?.feature?.properties?.name || 'Unknown';
                  return `${countryName}: ${val} abuse score`;
                }
              }
            }
          }
        }
      });
    };

    run().catch((err) => console.error(err));

    return () => {
      cancelled = true;
      mapChartRef.current?.destroy();
      mapChartRef.current = null;
    };
  }, [abuseLogs]);

  if (loading) {
    return (
      <div className="security-page">
        <p>Loading…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="security-page">
        <p>{error}</p>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="security-page">
        <p>No security logs available.</p>
      </div>
    );
  }

  return (
    <div className="security-page">
      <ul className="logs">
        {logs.map((log, idx) => (
          <li className="log-item" key={`${log.sessionID}-${idx}`}>
            <small>Time: {new Date(log.time).toLocaleString()}</small>
            <small>IP: {log.ipAddress}</small>
            <small>Session: {log.sessionID}</small>
          </li>
        ))}
      </ul>

      <div className="panel">
        <h2>Sessions per Day</h2>
        <canvas ref={lineCanvasRef} />
      </div>

      <div className="panel">
        <h2>🌍 Global Attack Heatmap</h2>
        <div className="map-container">
          <canvas ref={mapCanvasRef} />
        </div>
      </div>
    </div>
  );
}
