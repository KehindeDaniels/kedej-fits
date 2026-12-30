import Link from "next/link";
import { Footer } from "@/components/layout/footer";
import { NOTICE_ACTION, NoticePage } from "@/components/layout/notice-page";

export default function NotFound() {
  return (
    <>
      <NoticePage
        title="This Page Isn’t Here."
        actions={
          <>
            <Link href="/collections" className={`${NOTICE_ACTION} bg-ivory text-ink hover:bg-ivory/85`}>
              EXPLORE THE COLLECTIONS
            </Link>
            <Link href="/search" className={`${NOTICE_ACTION} border border-ivory/30 hover:border-ivory`}>
              SEARCH EVERY PIECE
            </Link>
          </>
        }
      >
        The address may have changed, or the piece may no longer be offered. Everything we make now is
        in the collections.
      </NoticePage>
      <Footer />
    </>
  );
}
