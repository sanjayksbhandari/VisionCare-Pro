import { SectionCard } from '@/components/common/SectionCard';
import { HomeActions } from '@/components/home/HomeActions';

export default function HomePage() {
  return (
    <main className="min-h-screen p-8">
      <section className="mx-auto max-w-6xl rounded-2xl bg-white p-8 shadow">
        <h1 className="text-4xl font-bold text-slate-900">VisionCare Pro</h1>
        <p className="mt-4 text-slate-600">
          End-to-end eye care and optical e-commerce platform with integrated bookings,
          prescriptions, products, orders, and payments.
        </p>

        <HomeActions />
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
