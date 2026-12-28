export default function Loading() {
  return <div className="wrap section" aria-busy="true"><div className="skeleton" style={{ height: 28, width: 220 }} /><div className="grid" style={{ marginTop: 24 }}>{Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton card-skel" />)}</div></div>;
}
