'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

/**
 * Wrapper ECharts SSR-safe: il grafico viene istanziato solo lato client.
 * I dati arrivano già filtrati lato server (RLS) dal componente parent.
 */
export default function Chart({
  option,
  height = 360,
}: {
  option: echarts.EChartsOption;
  height?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const chart = echarts.init(ref.current);
    chart.setOption(option);
    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      chart.dispose();
    };
  }, [option]);

  return <div ref={ref} style={{ width: '100%', height }} />;
}
