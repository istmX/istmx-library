function Contanier({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-[700px] px-5 sm:px-8">
      <div className="relative z-10">{children}</div>
    </div>
  )
}

export default Contanier
