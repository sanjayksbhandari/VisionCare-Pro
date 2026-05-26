import Link from 'next/link';
import { SectionCard } from '@/components/common/SectionCard';

export default function HomePage() {
  return (
    <main className="min-h-screen p-8">
      <section className="mx-auto max-w-6xl rounded-2xl bg-white p-8 shadow">
        <h1 className="text-4xl font-bold text-slate-900">VisionCare Pro</h1>
        <p className="mt-4 text-slate-600">
          End-to-end eye care and optical e-commerce platform with integrated bookings,
          prescriptions, products, orders, and payments.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/appointments" className="rounded bg-primary px-4 py-2 text-white">
            Manage Appointments
          </Link>
          <Link href="/shop" className="rounded bg-accent px-4 py-2 text-white">
            Shop Products
          </Link>
          <Link href="/orders" className="rounded border px-4 py-2">
            Track Orders
          </Link>
        </div>
      </section>

      <section className="mx-auto mt-8 grid max-w-6xl gap-4 md:grid-cols-3">
        <SectionCard
          title="Hospital Operations"
          description="Patient and doctor workflows, appointment scheduling, and consultation lifecycle."
        />
        <SectionCard
          title="E-commerce"
          description="Catalog browsing, cart management, checkout, order placement, and payment initiation."
        />
        <SectionCard
          title="Account"
          description="Secure authentication, profile management, and role-based user experience."
        />
      </section>
    </main>
  );
}
