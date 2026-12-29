// Preserve the platform's receipt format using Vitest's public result API.
export function receiptFiles(modules) {
  const state = value => ({ passed: 'pass', failed: 'fail', skipped: 'skip' })[value] ?? value
  const task = entity => {
    const result = entity.type === 'test' ? entity.result() : { state: entity.state(), errors: entity.errors() }
    return { name: entity.name, type: entity.type === 'test' ? 'test' : 'suite',
      result: { ...result, state: state(result.state), duration: entity.diagnostic?.()?.duration ?? 0 },
      tasks: entity.children === undefined ? [] : [...entity.children].map(task) }
  }
  return modules.map(module => ({ ...task(module), filepath: module.moduleId, name: module.relativeModuleId,
    collectDuration: module.diagnostic().collectDuration, setupDuration: module.diagnostic().setupDuration,
    environmentLoad: module.diagnostic().environmentSetupDuration }))
}
