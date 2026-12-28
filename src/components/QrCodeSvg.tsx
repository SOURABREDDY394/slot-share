import React, { useMemo } from 'react';
import { buildQrMatrix } from '../utils/format';

export const QrCodeSvg: React.FC<{ value: string; size?: number }> = ({
  value,
  size = 124,
}) => {
  const matrix = useMemo(() => buildQrMatrix(value, 21), [value]);
  const view = matrix.length + 4;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${view} ${view}`}
      className="rounded-[6px] border-[2.5px] border-[#15131a] bg-white p-1"
      role="img"
      aria-label={`QR code for ${value}`}
    >
      <rect width={view} height={view} fill="#ffffff" />
      {matrix.map((row, y) =>
        row.map((on, x) =>
          on ? (
            <rect key={`${x}-${y}`} x={x + 2} y={y + 2} width={0.96} height={0.96} fill="#15131a" />
          ) : null,
        ),
      )}
    </svg>
  );
};
