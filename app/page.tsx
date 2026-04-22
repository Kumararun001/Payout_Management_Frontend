import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-4xl mb-8">Payout Management</h1>
        <Link href="/login" className="bg-blue-500 text-white px-4 py-2 mr-4">Login</Link>
        <Link href="/register" className="bg-green-500 text-white px-4 py-2 mr-4">Register</Link>
        <Link href="/vendors" className="bg-purple-500 text-white px-4 py-2">Vendors</Link>
      </div>
    </div>
  );
}
