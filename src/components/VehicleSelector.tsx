import React from 'react';
import { ANIOS, VEHICULOS, VEH_TIPOS, VehiculoTipo } from '../data/catalog';

export interface VehicleState {
  tipo: VehiculoTipo | '';
  marca: string;
  modelo: string;
  anio: string;
}

interface VehicleSelectorProps {
  veh: VehicleState;
  onChange: (next: VehicleState) => void;
}

export const VehicleSelector: React.FC<VehicleSelectorProps> = ({ veh, onChange }) => {
  const marcas = veh.tipo ? [...Object.keys(VEHICULOS[veh.tipo]), 'Otra marca'] : [];
  const modelos =
    veh.tipo && veh.marca ? VEHICULOS[veh.tipo][veh.marca] || ['Otro modelo'] : [];

  const handleTipoClick = (tipo: VehiculoTipo) => {
    const igual = veh.tipo === tipo;
    onChange({
      tipo: igual ? '' : tipo,
      marca: '',
      modelo: '',
      anio: igual ? '' : veh.anio,
    });
  };

  return (
    <div>
      <div className="pills" role="group" aria-label="Tipo de vehículo">
        {(Object.entries(VEH_TIPOS) as [VehiculoTipo, { nombre: string; icono: string }][]).map(
          ([k, t]) => (
            <button
              key={k}
              type="button"
              className="pill"
              aria-pressed={veh.tipo === k}
              onClick={() => handleTipoClick(k)}
            >
              <i className={`fa-solid ${t.icono}`} aria-hidden="true" /> {t.nombre}
            </button>
          ),
        )}
      </div>

      <div className="sel-grid">
        <label>
          Marca
          <select
            value={veh.marca}
            disabled={!veh.tipo}
            onChange={(e) => onChange({ ...veh, marca: e.target.value, modelo: '' })}
          >
            <option value="">Elige marca</option>
            {marcas.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label>
          Modelo
          <select
            value={veh.modelo}
            disabled={!veh.marca}
            onChange={(e) => onChange({ ...veh, modelo: e.target.value })}
          >
            <option value="">Elige modelo</option>
            {modelos.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label>
          Año
          <select
            value={veh.anio}
            disabled={!veh.tipo}
            onChange={(e) => onChange({ ...veh, anio: e.target.value })}
          >
            <option value="">Elige año</option>
            {ANIOS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
      </div>

      {veh.tipo && (
        <button
          type="button"
          className="link-btn sel-quitar"
          onClick={() => onChange({ tipo: '', marca: '', modelo: '', anio: '' })}
        >
          Quitar vehículo
        </button>
      )}
    </div>
  );
};
