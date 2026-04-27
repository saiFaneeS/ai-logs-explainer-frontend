type Subscriber = (files: { name: string; content: string }[]) => void

class LogBridge {
  private subscribers: Subscriber[] = []

  subscribe(fn: Subscriber) {
    this.subscribers.push(fn)
    return () => {
      this.subscribers = this.subscribers.filter((s) => s !== fn)
    }
  }

  send(files: { name: string; content: string }[]) {
    this.subscribers.forEach((fn) => fn(files))
  }
}

export const logBridge = new LogBridge()