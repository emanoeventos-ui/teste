export function LogoArmazem() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-10 w-10"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Fundo verde do "A" */}
      <path
        d="M 30 50 L 45 20 L 60 50 Z"
        fill="#22c55e"
      />
      {/* Fundo cinza do "S" */}
      <path
        d="M 65 30 Q 75 30 75 40 Q 75 50 65 50 Q 75 50 75 60 Q 75 70 65 70 Q 55 70 55 60"
        fill="#4b5563"
        stroke="#4b5563"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Texto "Armazém de Stands" */}
      <text
        x="60"
        y="95"
        fontSize="8"
        fontWeight="bold"
        textAnchor="middle"
        fill="#22c55e"
        fontFamily="Arial, sans-serif"
      >
        Armazém de Stands
      </text>
    </svg>
  );
}
