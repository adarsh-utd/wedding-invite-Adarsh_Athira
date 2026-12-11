// Timeline pictures: photos from /public/photos.
function Temple() {
  return <img className="tl-photo tl-temple" src="/photos/temple.jpg" alt="Temple gopuram" loading="lazy" />;
}

function Sadhya() {
  return <img className="tl-photo" src="/photos/Sadhya_DSW.jpg" alt="Wedding sadhya on a banana leaf" loading="lazy" />;
}

function Reception() {
  return <img className="tl-photo tl-temple tl-reception" src="/photos/reception.jpg" alt="Cheers at the reception" loading="lazy" />;
}

const ART = { temple: Temple, sadhya: Sadhya, reception: Reception };

export default function Illustration({ name }) {
  const Art = ART[name];
  return Art ? <Art /> : null;
}
