export default function Footer() {
  return (
    <div className="footer">
      <div className="f-left">
        <span>© {new Date().getFullYear()} Abubakar Tafawa Balewa University, Bauchi</span>
      </div>
      <div>
        Works Department · Security Unit ·{' '}
        <a href="mailto:transport@atbu.edu.ng" onClick={(e) => e.stopPropagation()}>Help &amp; Support</a>
      </div>
    </div>
  );
}
