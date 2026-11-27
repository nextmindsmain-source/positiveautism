const OUT = 'https://positiveautism.org'

export default function Footer() {
  return (
    <footer className="relative z-[2] border-t border-fg/10 bg-bg py-14">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img src="/img/brand/mark.png" alt="" width="72" height="72" />
          <p className="mt-4 font-display text-2xl text-accent">Positive Autism</p>
          <p className="mt-2 max-w-[38ch] text-fg/75">Tools and stories that help autistic people grow, from a family that lives it.</p>
        </div>
        <div>
          <h2 className="label text-accent">Contact</h2>
          <ul className="mt-4 space-y-2 text-fg/80">
            <li><a className="hover:text-accent" href="mailto:hello@positiveautism.org">hello@positiveautism.org</a></li>
            <li>Thorold, ON L2V 0H3</li>
            <li><a className="hover:text-accent" href="https://www.facebook.com/PositiveAutism.org/" target="_blank" rel="noreferrer">Facebook</a></li>
            <li><a className="hover:text-accent" href="https://www.youtube.com/channel/UCgMx6kRjfPaXH6XFvsTFd8A" target="_blank" rel="noreferrer">YouTube</a></li>
          </ul>
        </div>
        <div>
          <h2 className="label text-accent">Quick links</h2>
          <ul className="mt-4 space-y-2 text-fg/80">
            <li><a className="hover:text-accent" href={`${OUT}/resources/`}>Resources library</a></li>
            <li><a className="hover:text-accent" href={`${OUT}/terms-and-conditions/`}>Terms and conditions</a></li>
            <li><a className="hover:text-accent" href={`${OUT}/contact/`}>Contact page</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap mt-12 flex flex-col gap-2 text-sm text-fg/60 md:flex-row md:justify-between">
        <p>© {new Date().getFullYear()} Positive Autism. All rights reserved.</p>
        <p>The opening film and some pictures are AI generated. Articles are for information, not medical advice.</p>
      </div>
    </footer>
  )
}
