// src/hooks/useTelemetrySimulator.ts
import { useEffect } from 'react';
import { useGreenhouseStore } from '../store/useGreenhouseStore';

export const useTelemetrySimulator = (enabled: boolean = true) => {
  const ingestTelemetry = useGreenhouseStore((state) => state.ingestTelemetry);
  const tickTimers = useGreenhouseStore((state) => state.tickTimers);

  // Reloj de 1 segundo para la cuenta regresiva de las electroválvulas en modo MANUAL
  useEffect(() => {
    const timerInterval = setInterval(() => {
      tickTimers();
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [tickTimers]);

  // Simulación de telemetría cada 3 segundos
  useEffect(() => {
    if (!enabled) return;

    const interval = setInterval(() => {
      const state = useGreenhouseStore.getState();
      const { left, right } = state.wings;

      const deltaTemp = (Math.random() - 0.48) * 0.6;
      const nextAmbientTemp = Math.min(38, Math.max(16, state.ambientTemp + deltaTemp));

      const calcNextMoisture = (current: number, isValveOpen: boolean, isPumpOn: boolean) => {
        const isFlowing = isValveOpen && isPumpOn;
        const delta = isFlowing
          ? 2.5 + Math.random() * 1.5
          : -(1.0 + Math.random() * 1.2);
        return Math.min(95, Math.max(15, Number((current + delta).toFixed(1))));
      };

      ingestTelemetry({
        ambientTemp: Number(nextAmbientTemp.toFixed(1)),
        leftMoisture: calcNextMoisture(left.soilMoisture, left.valveOpen, state.pumpActive),
        rightMoisture: calcNextMoisture(right.soilMoisture, right.valveOpen, state.pumpActive),
        leftTemp: Number((nextAmbientTemp - 0.3 + Math.random() * 0.4).toFixed(1)),
        rightTemp: Number((nextAmbientTemp + 0.2 + Math.random() * 0.4).toFixed(1)),
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [enabled, ingestTelemetry]);
};