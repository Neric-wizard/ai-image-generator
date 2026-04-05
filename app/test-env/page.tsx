export default function TestEnv() {
  return (
    <div>
      <p>Token exists: {process.env.REPLICATE_API_TOKEN ? "YES" : "NO"}</p>
      <p>Token preview: {process.env.REPLICATE_API_TOKEN?.substring(0, 10)}...</p>
    </div>
  );
}