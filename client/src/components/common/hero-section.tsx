import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

const slides = [
  {
    image: '/images/je-keyboard.webp',
    title: 'მექანიკური კლავიატურები',
    description: 'შეარჩიე კლავიატურა ზომის, ხმისა და ღილაკების სვლის მიხედვით.',
    href: '/products?category=keyboards',
  },
  {
    image: '/images/je-mouse.webp',
    title: 'გეიმინგ მაუსები',
    description: 'იპოვე მაუსი, რომელიც ხელში კომფორტულად გიჭირავს და შენს თამაშს ერგება.',
    href: '/products?category=mice',
  },
  {
    image: '/images/je-headset.webp',
    title: 'გეიმინგ ყურსასმენები',
    description: 'გაიგონე თამაშის დეტალები და ისაუბრე გუნდთან მკაფიოდ.',
    href: '/products?category=headsets',
  },
];

const control = 'grid size-11 place-items-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white';

export default function HeroSwiper() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const start = useRef<[number, number] | null>(null);
  const slide = slides[index]!;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => { if (media.matches) setPaused(true); };
    const visibility = () => setVisible(!document.hidden);
    motion();
    visibility();
    media.addEventListener('change', motion);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      media.removeEventListener('change', motion);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    if (paused || hovered || !visible) return;
    const timer = window.setTimeout(() => setIndex(i => (i + 1) % slides.length), 6500);
    return () => window.clearTimeout(timer);
  }, [index, paused, hovered, visible]);

  function select(i: number) {
    setIndex((i + slides.length) % slides.length);
    setPaused(true);
  }

  return (
    <section
      aria-label="Je SHOP — კატეგორიები"
      className="@container relative isolate overflow-hidden bg-[#111113] text-white"
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={e => { if (e.target.matches(':focus-visible')) setPaused(true); }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft') select(index - 1);
        if (e.key === 'ArrowRight') select(index + 1);
      }}
      onTouchStart={e => {
        const t = e.touches[0];
        start.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null;
      }}
      onTouchCancel={() => { start.current = null; }}
      onTouchEnd={e => {
        if (!start.current) return;
        const [x, y] = start.current;
        start.current = null;
        const t = e.changedTouches[0];
        const dx = t.clientX - x;
        if (Math.abs(dx) > Math.max(50, Math.abs(t.clientY - y) * 1.5))
          select(index + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="relative h-[clamp(220px,62cqw,340px)] @[760px]:absolute @[760px]:inset-0 @[760px]:h-full">
        {slides.map((item, i) => (
          <img key={item.image} src={item.image} alt="" draggable={false}
            className={'absolute inset-0 size-full object-cover object-right transition-opacity duration-700 motion-reduce:transition-none ' +
              (index === i ? 'opacity-100' : 'opacity-0')} />
        ))}
        <div className="absolute inset-0 bg-linear-to-t from-[#111113] via-transparent to-transparent @[760px]:bg-linear-to-r @[760px]:from-black/70 @[760px]:via-black/25" />
      </div>
      <div className="relative flex min-h-[324px] flex-col px-6 pb-4 @[760px]:min-h-[clamp(430px,48cqw,660px)] @[760px]:px-[6%] @[760px]:pt-12 @[760px]:pb-6">
        <div className="my-auto py-3 @[760px]:w-[46%]">
          <div aria-live={paused ? 'polite' : 'off'} aria-atomic="true">
            <h1 className="text-[clamp(1.65rem,6.9cqw,2.5rem)] leading-[1.18] font-bold @[760px]:text-[clamp(2rem,4.1cqw,4rem)]">
              {slide.title.split(' ')[0]}<br />{slide.title.split(' ')[1]}
            </h1>
            <p className="mt-4 min-h-[3.4em] max-w-[25rem] text-sm leading-[1.7] text-zinc-300 @[760px]:text-base">
              {slide.description}
            </p>
          </div>
          <Link to={slide.href} className="group mt-5 inline-flex min-h-12 items-center gap-4 rounded-xl bg-[#6725df] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#5720bf] focus-visible:outline-2 focus-visible:outline-offset-4">
            კოლექციის ნახვა
            <ArrowRight size={18} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-4 flex items-center gap-2">
          {slides.map((item, i) => (
            <button type="button" key={item.image} aria-label={item.title}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => select(i)} className="flex h-11 w-8 items-center @[760px]:w-12">
              <span className={'h-[3px] w-full rounded-full ' + (i === index ? 'bg-violet-400' : 'bg-white/30')} />
            </button>
          ))}
          <button type="button" className={control} onClick={() => setPaused(p => !p)}
            aria-label={paused ? 'ავტომატური ჩვენების ჩართვა' : 'ავტომატური ჩვენების შეჩერება'}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
          <div className="ml-auto flex rounded-full border border-white/20 bg-black/40">
            <button type="button" className={control} aria-label="წინა სლაიდი" onClick={() => select(index - 1)}><ChevronLeft size={20} /></button>
            <button type="button" className={control} aria-label="შემდეგი სლაიდი" onClick={() => select(index + 1)}><ChevronRight size={20} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
