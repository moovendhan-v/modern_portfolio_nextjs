'use client';

import { useEffect, useRef, useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiMaximize2, FiPlay, FiX } from 'react-icons/fi';
import { PageHeading, stagger } from './ui';
import type { Content } from '@/lib/schema';

export default function Gallery({ intro, film, items }: Content['gallery']) {
  const [selected, setSelected] = useState<number | 'film' | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const move = (by: number) =>
    setSelected((i) => (typeof i === 'number' ? (i + by + items.length) % items.length : i));

  useEffect(() => {
    if (selected !== null && !modal.current?.open) modal.current?.showModal();
  }, [selected]);
  const current = typeof selected === 'number' ? items[selected] : undefined;

  return (
    <>
      <PageHeading title="Gallery" info={intro}>
        {film && (
          <button className="btn" onClick={() => setSelected('film')}>
            <FiPlay /> Play short film
          </button>
        )}
      </PageHeading>
      <section className="band section mosaic">
        {items.map((item, i) => (
          <button key={item.image + i} className="photo enter" style={stagger(i)} onClick={() => setSelected(i)}>
            <img alt={item.alt} src={item.image} />
            <span className="glass">{item.title} <FiMaximize2 /></span>
          </button>
        ))}
      </section>
      <dialog
        aria-label="Gallery viewer"
        ref={modal}
        onClose={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === modal.current) modal.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1);
          if (e.key === 'ArrowLeft') move(-1);
        }}
      >
        <div className="viewer">
          <button className="close glass" aria-label="Close" onClick={() => modal.current?.close()}><FiX /></button>
          {current && (
            <>
              <img key={current.image} src={current.image} alt={current.alt} className="enter" />
              <div className="slideNav">
                <button aria-label="Previous photo" onClick={() => move(-1)}><FiChevronLeft /></button>
                <span aria-live="polite">{current.title} · {(selected as number) + 1} / {items.length}</span>
                <button aria-label="Next photo" onClick={() => move(1)}><FiChevronRight /></button>
              </div>
            </>
          )}
          {selected === 'film' && <video src={film} controls autoPlay muted playsInline aria-label="Short film" />}
        </div>
      </dialog>
    </>
  );
}
