import Link from 'next/link';
import { Actions, Phone } from '../components/Common';

export default function NotFound() {
  return (
    <main>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <h1>페이지를 찾을 수 없습니다</h1>
            <p className="hero-lead">주소가 바뀌었거나 아직 열리지 않은 페이지입니다. <Link href="/area/" prefetch={false}>지역 목록</Link>에서 찾아보시거나 바로 전화 주세요.</p>
            <Actions second={{ href: '/area/', label: '지역 목록' }} />
          </div>
          <Phone />
        </div>
      </section>
    </main>
  );
}
