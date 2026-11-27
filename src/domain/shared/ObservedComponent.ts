export interface DomainFact {
  readonly kind: string
}

export type DomainFactObserver<TFact extends DomainFact> = (fact: TFact) => void

export abstract class ObservedComponent<TFact extends DomainFact> {
  public readonly id: string
  private readonly observe: DomainFactObserver<TFact>

  protected constructor(id: string, observe: DomainFactObserver<TFact>) {
    this.id = id
    this.observe = observe
  }

  protected emit(fact: TFact): void {
    this.observe(fact)
  }
}
