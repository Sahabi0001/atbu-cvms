export default function Logo({ dark }) {
  return (
    <div className="logo">
      <svg className="logo-mark" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="23" fill={dark ? '#0F1830' : '#14213D'} />
        <path d="M8 30 L20 16 L28 26 L34 18 L42 30" stroke="#E8A33D" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="20" cy="16" r="3" fill="#3FA66B" />
        <circle cx="42" cy="30" r="3" fill="#E8A33D" />
      </svg>
      <div className="logo-text">
        <b>ATBU CVMS</b>
        <span>Campus Transport System</span>
      </div>
    </div>
  );
}
