// 책 표지. 진짜 표지 이미지(cover)가 있으면 이미지를, 없으면 색깔 표지를 보여줘요.
export default function BookCover({ book, small = false }) {
  if (book.cover) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="cover-img" src={book.cover} alt={`${book.title} 표지`} />;
  }
  return (
    <div className={`cover-fake ${small ? "cover-small" : ""}`} style={{ background: book.color }}>
      <span className="cover-title">{book.title}</span>
      <span className="cover-author">{book.author}</span>
    </div>
  );
}
