import React from 'react'
import styled from 'styled-components'
import { Formik, Form, Field, FieldProps, FormikHelpers } from 'formik'
import * as Yup from 'yup'
import { TestCase, CreateTestCaseInput, UpdateTestCaseInput } from '@testloft/shared'
import { Button } from '../ui/Button'
import { Input, Textarea, Label, FormGroup, ErrorText } from '../ui/Input'
import { Select } from '../ui/Select'

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 ${({ theme }) => theme.spacing[4]};

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`

const FullWidth = styled.div`
  grid-column: 1 / -1;
`

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing[3]};
  justify-content: flex-end;
  margin-top: ${({ theme }) => theme.spacing[6]};
`

const SectionTitle = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  margin-top: ${({ theme }) => theme.spacing[2]};
  grid-column: 1 / -1;
`

export interface TestCaseFormValues {
  title: string
  status: string
  priority: string
  type: string
  automationStatus: string
  tags: string
  preconditions: string
  expectedResult: string
  body: string
}

const validationSchema = Yup.object({
  title: Yup.string().required('Title is required'),
  status: Yup.string().required('Status is required'),
  priority: Yup.string().required('Priority is required'),
  type: Yup.string().required('Type is required'),
  automationStatus: Yup.string().required('Automation status is required'),
})

interface TestCaseFormProps {
  initialValues?: Partial<TestCaseFormValues>
  onSubmit: (values: TestCaseFormValues) => Promise<void>
  onCancel: () => void
  submitLabel?: string
}

const defaultValues: TestCaseFormValues = {
  title: '',
  status: 'draft',
  priority: 'medium',
  type: 'functional',
  automationStatus: 'manual',
  tags: '',
  preconditions: '',
  expectedResult: '',
  body: '',
}

export function TestCaseForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save',
}: TestCaseFormProps) {
  const merged = { ...defaultValues, ...initialValues }

  return (
    <Formik
      initialValues={merged}
      validationSchema={validationSchema}
      onSubmit={async (values, helpers: FormikHelpers<TestCaseFormValues>) => {
        await onSubmit(values)
        helpers.setSubmitting(false)
      }}
    >
      {({ errors, touched, isSubmitting }) => (
        <Form>
          <Grid>
            <SectionTitle>Basic Info</SectionTitle>

            <FullWidth>
              <FormGroup>
                <Label htmlFor="title">Title *</Label>
                <Field name="title">
                  {({ field }: FieldProps) => (
                    <Input id="title" {...field} placeholder="e.g. Login with valid credentials" />
                  )}
                </Field>
                {errors.title && touched.title && <ErrorText>{errors.title}</ErrorText>}
              </FormGroup>
            </FullWidth>

            <FormGroup>
              <Label htmlFor="status">Status *</Label>
              <Field name="status">
                {({ field }: FieldProps) => (
                  <Select id="status" {...field}>
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="deprecated">Deprecated</option>
                  </Select>
                )}
              </Field>
            </FormGroup>

            <FormGroup>
              <Label htmlFor="priority">Priority *</Label>
              <Field name="priority">
                {({ field }: FieldProps) => (
                  <Select id="priority" {...field}>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </Select>
                )}
              </Field>
            </FormGroup>

            <FormGroup>
              <Label htmlFor="type">Type *</Label>
              <Field name="type">
                {({ field }: FieldProps) => (
                  <Select id="type" {...field}>
                    <option value="functional">Functional</option>
                    <option value="regression">Regression</option>
                    <option value="smoke">Smoke</option>
                    <option value="e2e">E2E</option>
                    <option value="unit">Unit</option>
                    <option value="performance">Performance</option>
                  </Select>
                )}
              </Field>
            </FormGroup>

            <FormGroup>
              <Label htmlFor="automationStatus">Automation Status *</Label>
              <Field name="automationStatus">
                {({ field }: FieldProps) => (
                  <Select id="automationStatus" {...field}>
                    <option value="manual">Manual</option>
                    <option value="automated">Automated</option>
                    <option value="to-be-automated">To Be Automated</option>
                  </Select>
                )}
              </Field>
            </FormGroup>

            <FullWidth>
              <FormGroup>
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Field name="tags">
                  {({ field }: FieldProps) => (
                    <Input id="tags" {...field} placeholder="smoke, regression, login" />
                  )}
                </Field>
              </FormGroup>
            </FullWidth>

            <SectionTitle>Details</SectionTitle>

            <FullWidth>
              <FormGroup>
                <Label htmlFor="preconditions">Preconditions</Label>
                <Field name="preconditions">
                  {({ field }: FieldProps) => (
                    <Input
                      id="preconditions"
                      {...field}
                      placeholder="e.g. User account exists in system"
                    />
                  )}
                </Field>
              </FormGroup>
            </FullWidth>

            <FullWidth>
              <FormGroup>
                <Label htmlFor="expectedResult">Expected Result</Label>
                <Field name="expectedResult">
                  {({ field }: FieldProps) => (
                    <Input
                      id="expectedResult"
                      {...field}
                      placeholder="e.g. User is redirected to dashboard"
                    />
                  )}
                </Field>
              </FormGroup>
            </FullWidth>

            <SectionTitle>Steps / Body (Markdown)</SectionTitle>

            <FullWidth>
              <FormGroup>
                <Label htmlFor="body">Test Steps</Label>
                <Field name="body">
                  {({ field }: FieldProps) => (
                    <Textarea
                      id="body"
                      {...field}
                      placeholder={`## Steps\n\n1. Navigate to /login\n2. Enter valid credentials\n3. Click Sign In`}
                      style={{ minHeight: '240px' }}
                    />
                  )}
                </Field>
              </FormGroup>
            </FullWidth>
          </Grid>

          <Actions>
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : submitLabel}
            </Button>
          </Actions>
        </Form>
      )}
    </Formik>
  )
}
