import { STORE_INITIALS, STORE_NAME } from '@/lib/shop';

// "Then" is faded denim and "Now" is fresh orange. Phones get the short version.
export default function Logo() {
  return (
    <>
      <span className="sr-only">{STORE_NAME}</span>
      <TwoTone text={STORE_NAME} className="hidden sm:inline" />
      <TwoTone text={STORE_INITIALS} className="sm:hidden" />
    </>
  );
}

function TwoTone({ text, className }) {
  const [then, now] = text.split('&');
  return (
    <span aria-hidden="true" className={className}>
      <span className="text-denim">{then}</span>&amp;<span className="text-tape">{now}</span>
    </span>
  );
}
