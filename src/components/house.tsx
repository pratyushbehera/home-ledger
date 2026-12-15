export function House() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 215" className="house">
      <circle cx="260" cy="110" r="100" fill="#ffda92" />
      <path fill="#66ac96" d="M0 215Q90 116 180 162T400 95V215" />
      <path fill="#328476" d="M0 215Q150 133 400 184V215" />
      <g stroke="#153f38" strokeWidth="3" strokeLinejoin="round">
        {[85, 325, 361].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i === 1 ? -18 : 8})`}>
            <rect
              x="-16"
              y="86"
              width="32"
              height="88"
              rx="16"
              fill="#94c5a0"
            />
            <path d="M0 185V119m0 24 10-10m-10 26-10-10" fill="none" />
          </g>
        ))}
        <path fill="#ffc29b" d="M123 185V89h167v96z" />
        <path fill="#e88966" d="M202 185V69h88v116z" />
        <path fill="#fff0cd" d="M119 186V98l51-53 52 53v88z" />
        <path fill="#eb946a" d="M170 44h91l44 55h-84z" />
        <path fill="#205c51" d="M106 101l64-66 64 66h-15l-49-51-49 51z" />
        <path fill="#296b61" d="M157 186v-39a13 13 0 0 1 26 0v39z" />
        <circle cx="170" cy="92" r="11" fill="#9cd4c6" />
        {[242, 267].map((x) => (
          <rect key={x} x={x} y="122" width="14" height="30" fill="#ffedbe" />
        ))}
        <path d="M63 187h304" strokeLinecap="round" />
      </g>
      <path fill="#fff0cd" d="M157 189h26l20 26h-72z" />
    </svg>
  );
}
