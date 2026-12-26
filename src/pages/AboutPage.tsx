import { SafeImage } from '../components/SafeImage';

export function AboutPage() {
  return (
    <main className="max-w-[1100px] mx-auto px-5 py-12 space-y-14">
      <section className="border-b border-slate-200 pb-12">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-indigo-600 mb-4">
          About Luxora
        </h1>
        <p className="text-base text-slate-600 max-w-3xl leading-relaxed mb-3">
          Luxora is a modern e-commerce platform created to deliver premium products for contemporary lifestyles. We believe that great design and reliable quality should go hand in hand, which is why every product is selected with attention to detail and usability.
        </p>
        <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
          Our marketplace brings buyers, verified sellers, and administrators together on a single secure platform built for style, trust, and convenience.
        </p>
      </section>

      <section className="border-b border-slate-200 pb-12">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-indigo-600 mb-6">
          Our Mission & Vision
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-[0_8px_20px_rgba(0,0,0,0.04)]">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Mission</h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Our mission is to provide customers with thoughtfully curated products that combine style, comfort, and durability. We aim to make online shopping simple, secure, and enjoyable through a clean interface and smooth user experience.
            </p>
          </div>
          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-[0_8px_20px_rgba(0,0,0,0.04)]">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Vision</h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              We envision Luxora as a trusted digital marketplace that sets a standard for quality, design, verified sellers, and customer satisfaction in the modern retail space.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 pb-12">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-indigo-600 mb-6">
          What Sets Us Apart
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            'High-quality carefully selected products',
            'Verified seller approval with email checks',
            'Customer trust and transparent orders',
            'Modern full-stack security & safeguards',
          ].map((item) => (
            <div
              key={item}
              className="bg-white rounded-2xl p-6 text-center text-sm font-semibold text-slate-800 border border-slate-100 shadow-[0_8px_20px_rgba(0,0,0,0.04)]"
            >
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-slate-200 pb-12">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-indigo-600 mb-6">
          Founder & Developer
        </h2>
        <div className="flex flex-col sm:flex-row items-center gap-8 bg-white rounded-2xl p-8 border border-slate-100 shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
          <SafeImage
            src="/assets/aistudio/pic_55e5f46d.jpeg"
            alt="Azka — Founder & Developer of Luxora"
            className="w-40 h-40 rounded-full object-cover shadow-lg shrink-0"
          />
          <div className="text-center sm:text-left">
            <h3 className="text-2xl font-bold text-slate-900">Azka</h3>
            <p className="text-sm font-semibold text-indigo-600 mt-1 mb-3">
              Full Stack Web Developer & Graphic Designer
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Luxora was designed and developed by Azka with a strong focus on clean design, role-based security, efficient functionality, and a polished user experience.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-indigo-600 mb-6">
          Our Commitment
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {['Customer Focus', 'Transparency', 'Reliability'].map((val) => (
            <div
              key={val}
              className="bg-indigo-600 text-white rounded-2xl py-6 px-4 text-center font-bold text-base shadow-[0_10px_24px_rgba(79,70,229,0.22)]"
            >
              {val}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
