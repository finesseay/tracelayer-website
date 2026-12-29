// Canonical Vitest result adapter. Only explicitly named original-case tests emit
// receipts; no inference, source scanning, or new test execution is performed.
import { receiptFiles } from './vitest-reporter-results.mjs'
export default class PerformanceCaseReporter {
  onTestRunEnd(modules, errors) { return this.onFinished(receiptFiles(modules), errors) }
  onFinished(files = [], errors = []) {
    if (errors.length) return
    const visit = (task, file) => {
      if (task.type === 'test') {
        const match = task.name.match(/\[performance-case:(performance:[a-f0-9]{24})\]/u)
        if (match) process.stdout.write(`TRACELAYER_PERFORMANCE_CASE:${JSON.stringify({ producer: 'canonical-vitest', findingId: match[1], file, testName: task.name, status: task.result?.state ?? 'unknown' })}\n`)
      }
      for (const child of task.tasks ?? []) visit(child, file)
    }
    for (const file of files) visit(file, file.filepath)
  }
}
