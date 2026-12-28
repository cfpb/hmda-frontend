import { describe, expect, it } from 'vitest'
import { statusBadge } from '../Status.jsx'
import {
  CREATED,
  MACRO_EDITS,
  SIGNED,
  UNINITIALIZED,
} from '../../constants/statusCodes.js'

const submissionWithCode = (code) => ({
  status: { code, message: '', description: '' },
})

describe('statusBadge', () => {
  it('shows refiling in progress when a previous submission is signed and the current one is not', () => {
    const previousSignedSubmission = submissionWithCode(SIGNED)
    const submission = submissionWithCode(MACRO_EDITS)

    expect(statusBadge(submission, previousSignedSubmission, false)).toEqual({
      text: 'Refiling in progress',
      type: 'info',
    })
  })

  it('shows accepted when the current submission is signed even if a previous one was signed', () => {
    const previousSignedSubmission = submissionWithCode(SIGNED)
    const submission = submissionWithCode(SIGNED)

    expect(statusBadge(submission, previousSignedSubmission, false)).toEqual({
      text: 'Accepted',
      type: 'success',
    })
  })

  it('does not show refiling in progress when no previous submission is signed', () => {
    const submission = submissionWithCode(MACRO_EDITS)

    expect(statusBadge(submission, undefined, false)).toEqual({
      text: 'In progress',
      type: 'info',
    })
  })

  it('handles an uninitialized submission', () => {
    const previousSignedSubmission = submissionWithCode(SIGNED)
    const submission = submissionWithCode(UNINITIALIZED)

    expect(statusBadge(submission, previousSignedSubmission, false)).toEqual({
      text: 'Refiling in progress',
      type: 'info',
    })
    expect(statusBadge(submission, undefined, false)).toEqual({
      text: 'Ready to start',
      type: 'info',
    })
    expect(statusBadge(submission, undefined, true)).toEqual({
      text: 'No data submitted',
      type: 'warning',
    })
  })

  it('shows ready to start for a created submission', () => {
    const submission = submissionWithCode(CREATED)

    expect(statusBadge(submission, undefined, false)).toEqual({
      text: 'Ready to start',
      type: 'info',
    })
  })
})
