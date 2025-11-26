'use client';

import React from 'react';
import { DeviceData } from '@/lib/types';

interface ExportButtonProps {
  data: DeviceData[];
}

export default function ExportButton({ data }: ExportButtonProps) {
  const exportToCSV = () => {
    if (data.length === 0) {
      alert('No data to export');
      return;
    }

    const sortedData = [...data].sort(
      (a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime()
    );

    // Create CSV header
    const headers = [
      'Timestamp',
      'Machine ID',
      'State',
      'Mode',
      'Status',
      'VR (V)',
      'VY (V)',
      'VB (V)',
      'IR (A)',
      'IY (A)',
      'IB (A)',
      'Power (kW)',
      'Energy Total (kWh)',
      'Power Factor',
      'Count Total',
      'Temperature (°C)',
      'Alarm Code',
    ];

    // Create CSV rows
    const rows = sortedData.map((d) => [
      d.ts,
      d.machine_id,
      d.state,
      d.mode,
      d.status,
      d.vr.toString(),
      d.vy.toString(),
      d.vb.toString(),
      d.ir.toString(),
      d.iy.toString(),
      d.ib.toString(),
      d.kw.toString(),
      d.kwh_total.toString(),
      d.pf.toString(),
      d.count_total.toString(),
      d.temp_c?.toString() || '',
      d.alarm_code || '',
    ]);

    // Combine header and rows
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `device_stream_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      onClick={exportToCSV}
      style={{
        padding: '0.5rem 1rem',
        backgroundColor: 'transparent',
        color: 'var(--color-text)',
        border: '1px solid var(--color-border)',
        borderRadius: 0,
        cursor: 'pointer',
        fontWeight: 500,
        fontSize: '0.875rem',
      }}
      aria-label="Export data to CSV"
      disabled={data.length === 0}
    >
      📥 Export CSV
    </button>
  );
}

