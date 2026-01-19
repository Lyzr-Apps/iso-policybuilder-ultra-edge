import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, FileText, Download, RefreshCw, CheckCircle2, Shield } from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// Agent ID from workflow.json
const AGENT_ID = "696da1a2c3a33af8ef060f83"

// TypeScript interfaces based on actual_test_response from schema
interface RoleResponsibility {
  role: string
  responsibilities: string[]
}

interface PolicyStatement {
  statement_id: string
  title: string
  description: string
  requirements: string[]
}

interface Procedure {
  procedure_id: string
  title: string
  steps: string[]
}

interface ControlMapping {
  control_id: string
  control_name: string
  policy_alignment: string
}

interface ComplianceRequirements {
  iso27001_controls: string[]
  control_mappings: ControlMapping[]
}

interface ReviewSchedule {
  frequency: string
  responsible_party: string
  approval_authority: string
}

interface PolicySections {
  purpose: string
  scope: string
  roles_and_responsibilities: RoleResponsibility[]
  policy_statements: PolicyStatement[]
  procedures: Procedure[]
  compliance_requirements: ComplianceRequirements
  review_schedule: ReviewSchedule
}

interface PolicyDocument {
  title: string
  policy_type: string
  version: string
  effective_date: string
  review_date: string
  sections: PolicySections
}

interface PolicyMetadata {
  company_name: string
  industry_sector: string
  company_size: string
  generation_notes: string
}

interface PolicyResult {
  policy_document: PolicyDocument
  metadata: PolicyMetadata
}

// Policy type options
const POLICY_TYPES = [
  { id: 'information_security', label: 'Information Security', icon: Shield },
  { id: 'access_control', label: 'Access Control', icon: Shield },
  { id: 'acceptable_use', label: 'Acceptable Use', icon: Shield },
  { id: 'incident_response', label: 'Incident Response', icon: Shield },
  { id: 'business_continuity', label: 'Business Continuity', icon: Shield },
  { id: 'risk_management', label: 'Risk Management', icon: Shield },
  { id: 'data_classification', label: 'Data Classification', icon: Shield },
  { id: 'third_party_security', label: 'Third-Party Security', icon: Shield },
]

// Industry sector options
const INDUSTRY_SECTORS = [
  'Finance',
  'Healthcare',
  'Technology',
  'Manufacturing',
  'Retail',
  'Government',
  'Other',
]

// Company size options
const COMPANY_SIZES = [
  '1-50',
  '51-200',
  '201-1000',
  '1000+',
]

// Policy selection card component
function PolicyCard({ policy, selected, onToggle }: {
  policy: typeof POLICY_TYPES[0]
  selected: boolean
  onToggle: () => void
}) {
  const Icon = policy.icon

  return (
    <button
      onClick={onToggle}
      className={`relative w-full h-20 rounded-lg border-2 transition-all ${
        selected
          ? 'border-blue-600 bg-blue-50'
          : 'border-gray-200 bg-white hover:border-gray-300'
      }`}
    >
      <div className="flex flex-col items-center justify-center h-full px-2">
        <Icon className={`h-5 w-5 mb-1 ${selected ? 'text-blue-600' : 'text-gray-500'}`} />
        <span className={`text-xs font-medium text-center ${selected ? 'text-blue-600' : 'text-gray-700'}`}>
          {policy.label}
        </span>
      </div>
      {selected && (
        <div className="absolute top-1 right-1">
          <CheckCircle2 className="h-4 w-4 text-blue-600" />
        </div>
      )}
    </button>
  )
}

export default function Home() {
  // Form state
  const [selectedPolicies, setSelectedPolicies] = useState<string[]>([])
  const [companyName, setCompanyName] = useState('Acme Corporation')
  const [industrySector, setIndustrySector] = useState('Technology')
  const [companySize, setCompanySize] = useState('201-1000')
  const [specificRequirements, setSpecificRequirements] = useState('')

  // Response state
  const [response, setResponse] = useState<NormalizedAgentResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Toggle policy selection
  const togglePolicy = (policyId: string) => {
    setSelectedPolicies(prev =>
      prev.includes(policyId)
        ? prev.filter(id => id !== policyId)
        : [...prev, policyId]
    )
  }

  // Check if form is valid
  const isFormValid = selectedPolicies.length > 0 && companyName.trim() !== '' && industrySector && companySize

  // Generate policy
  const generatePolicy = async () => {
    setLoading(true)
    setError(null)

    try {
      const message = JSON.stringify({
        policyTypes: selectedPolicies,
        companyName,
        industrySector,
        companySize,
        specificRequirements,
      })

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response.status === 'success') {
        setResponse(result.response)
      } else {
        setError(result.error || result.response.message || 'Failed to generate policy')
      }
    } catch (err) {
      setError('Network error occurred')
    } finally {
      setLoading(false)
    }
  }

  // Get policy result data
  const policyResult = response?.result as PolicyResult | undefined
  const policyDoc = policyResult?.policy_document
  const metadata = policyResult?.metadata

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">ISO27001 Policy Generator</h1>
              <p className="text-sm text-gray-600">Generate compliant policy documents instantly</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main content - Two column layout */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Panel - Configuration (40%) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Policy Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Select Policy Types</CardTitle>
                <CardDescription>Choose one or more policies to generate</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {POLICY_TYPES.map(policy => (
                    <PolicyCard
                      key={policy.id}
                      policy={policy}
                      selected={selectedPolicies.includes(policy.id)}
                      onToggle={() => togglePolicy(policy.id)}
                    />
                  ))}
                </div>
                {selectedPolicies.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-600">
                      {selectedPolicies.length} {selectedPolicies.length === 1 ? 'policy' : 'policies'} selected
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Organization Context Form */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Organization Context</CardTitle>
                <CardDescription>Provide your company details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name *</Label>
                  <Input
                    id="companyName"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter company name"
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="industrySector">Industry Sector *</Label>
                  <Select value={industrySector} onValueChange={setIndustrySector}>
                    <SelectTrigger id="industrySector" className="h-11">
                      <SelectValue placeholder="Select industry" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDUSTRY_SECTORS.map(sector => (
                        <SelectItem key={sector} value={sector}>
                          {sector}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="companySize">Company Size *</Label>
                  <Select value={companySize} onValueChange={setCompanySize}>
                    <SelectTrigger id="companySize" className="h-11">
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      {COMPANY_SIZES.map(size => (
                        <SelectItem key={size} value={size}>
                          {size} employees
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="specificRequirements">Specific Requirements (Optional)</Label>
                  <Textarea
                    id="specificRequirements"
                    value={specificRequirements}
                    onChange={(e) => setSpecificRequirements(e.target.value)}
                    placeholder="Add any specific requirements or customizations..."
                    rows={4}
                    className="resize-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Generate Button */}
            <Button
              onClick={generatePolicy}
              disabled={!isFormValid || loading}
              className="w-full h-11 text-base bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating Policy...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-5 w-5" />
                  Generate Policy Document
                </>
              )}
            </Button>
          </div>

          {/* Right Panel - Output (60%) */}
          <div className="lg:col-span-3">
            <Card className="h-full">
              <CardHeader className="border-b bg-white sticky top-0 z-10">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      {policyDoc ? policyDoc.title : 'Policy Document'}
                    </CardTitle>
                    {policyDoc && (
                      <CardDescription className="mt-1">
                        Version {policyDoc.version} | Effective: {policyDoc.effective_date}
                      </CardDescription>
                    )}
                  </div>
                  {policyDoc && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={generatePolicy}
                        disabled={loading}
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Regenerate
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-1" />
                        DOCX
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-1" />
                        PDF
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="p-0">
                {/* Empty State */}
                {!response && !loading && !error && (
                  <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                    <FileText className="h-16 w-16 text-gray-300 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Ready to Generate Your Policy
                    </h3>
                    <p className="text-gray-600 max-w-md">
                      Select policies and fill in your organization details to generate your ISO27001-compliant documentation
                    </p>
                  </div>
                )}

                {/* Loading State */}
                {loading && (
                  <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="h-12 w-12 text-blue-600 animate-spin mb-4" />
                    <p className="text-gray-600 font-medium">Generating your policy document...</p>
                    <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
                  </div>
                )}

                {/* Error State */}
                {error && (
                  <div className="p-6">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
                      <p className="font-medium">Error generating policy</p>
                      <p className="text-sm mt-1">{error}</p>
                    </div>
                  </div>
                )}

                {/* Generated State */}
                {policyDoc && (
                  <div className="p-6">
                    <Tabs defaultValue="purpose" className="w-full">
                      <TabsList className="grid grid-cols-7 w-full mb-6">
                        <TabsTrigger value="purpose" className="text-xs">Purpose</TabsTrigger>
                        <TabsTrigger value="scope" className="text-xs">Scope</TabsTrigger>
                        <TabsTrigger value="roles" className="text-xs">Roles</TabsTrigger>
                        <TabsTrigger value="statements" className="text-xs">Statements</TabsTrigger>
                        <TabsTrigger value="procedures" className="text-xs">Procedures</TabsTrigger>
                        <TabsTrigger value="compliance" className="text-xs">Compliance</TabsTrigger>
                        <TabsTrigger value="review" className="text-xs">Review</TabsTrigger>
                      </TabsList>

                      <ScrollArea className="h-[600px] pr-4">
                        {/* Purpose Tab */}
                        <TabsContent value="purpose" className="mt-0">
                          <div className="space-y-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 mb-3">Purpose</h3>
                              <p className="text-gray-700 leading-relaxed">
                                {policyDoc.sections.purpose}
                              </p>
                            </div>
                            {metadata && (
                              <div className="mt-6 pt-6 border-t">
                                <h4 className="text-sm font-semibold text-gray-900 mb-3">Document Information</h4>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                  <div>
                                    <span className="text-gray-600">Company:</span>
                                    <p className="font-medium text-gray-900">{metadata.company_name}</p>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">Industry:</span>
                                    <p className="font-medium text-gray-900">{metadata.industry_sector}</p>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">Size:</span>
                                    <p className="font-medium text-gray-900">{metadata.company_size}</p>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">Policy Type:</span>
                                    <p className="font-medium text-gray-900">{policyDoc.policy_type}</p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </TabsContent>

                        {/* Scope Tab */}
                        <TabsContent value="scope" className="mt-0">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">Scope</h3>
                            <p className="text-gray-700 leading-relaxed">
                              {policyDoc.sections.scope}
                            </p>
                          </div>
                        </TabsContent>

                        {/* Roles Tab */}
                        <TabsContent value="roles" className="mt-0">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Roles & Responsibilities</h3>
                            <div className="space-y-4">
                              {policyDoc.sections.roles_and_responsibilities.map((role, idx) => (
                                <Card key={idx} className="border-l-4 border-l-blue-500">
                                  <CardHeader className="pb-3">
                                    <CardTitle className="text-base text-gray-900">{role.role}</CardTitle>
                                  </CardHeader>
                                  <CardContent>
                                    <ul className="space-y-2">
                                      {role.responsibilities.map((resp, respIdx) => (
                                        <li key={respIdx} className="text-sm text-gray-700 flex gap-2">
                                          <span className="text-blue-600 mt-1">•</span>
                                          <span>{resp}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </div>
                        </TabsContent>

                        {/* Policy Statements Tab */}
                        <TabsContent value="statements" className="mt-0">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Policy Statements</h3>
                            <div className="space-y-4">
                              {policyDoc.sections.policy_statements.map((statement, idx) => (
                                <Card key={idx}>
                                  <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                      <div className="flex-1">
                                        <Badge variant="outline" className="mb-2">{statement.statement_id}</Badge>
                                        <CardTitle className="text-base text-gray-900">{statement.title}</CardTitle>
                                      </div>
                                    </div>
                                    <CardDescription className="mt-2">{statement.description}</CardDescription>
                                  </CardHeader>
                                  <CardContent>
                                    <p className="text-sm font-medium text-gray-700 mb-2">Requirements:</p>
                                    <ul className="space-y-2">
                                      {statement.requirements.map((req, reqIdx) => (
                                        <li key={reqIdx} className="text-sm text-gray-700 flex gap-2">
                                          <span className="text-blue-600 mt-1">•</span>
                                          <span>{req}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </div>
                        </TabsContent>

                        {/* Procedures Tab */}
                        <TabsContent value="procedures" className="mt-0">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Procedures</h3>
                            <div className="space-y-4">
                              {policyDoc.sections.procedures.map((procedure, idx) => (
                                <Card key={idx} className="border-l-4 border-l-green-500">
                                  <CardHeader className="pb-3">
                                    <Badge variant="outline" className="mb-2 w-fit">{procedure.procedure_id}</Badge>
                                    <CardTitle className="text-base text-gray-900">{procedure.title}</CardTitle>
                                  </CardHeader>
                                  <CardContent>
                                    <ol className="space-y-2">
                                      {procedure.steps.map((step, stepIdx) => (
                                        <li key={stepIdx} className="text-sm text-gray-700 flex gap-3">
                                          <span className="font-semibold text-green-600 min-w-6">{stepIdx + 1}.</span>
                                          <span>{step}</span>
                                        </li>
                                      ))}
                                    </ol>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </div>
                        </TabsContent>

                        {/* Compliance Tab */}
                        <TabsContent value="compliance" className="mt-0">
                          <div className="space-y-6">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 mb-3">Compliance Requirements</h3>
                              <p className="text-sm text-gray-600 mb-4">ISO27001:2022 Controls</p>
                              <div className="flex flex-wrap gap-2 mb-6">
                                {policyDoc.sections.compliance_requirements.iso27001_controls.map((control, idx) => (
                                  <Badge key={idx} variant="secondary" className="text-sm">
                                    {control}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <Separator />

                            <div>
                              <h4 className="text-base font-semibold text-gray-900 mb-4">Control Mappings</h4>
                              <div className="space-y-3">
                                {policyDoc.sections.compliance_requirements.control_mappings.map((mapping, idx) => (
                                  <Card key={idx} className="bg-slate-50">
                                    <CardContent className="pt-4">
                                      <div className="flex items-start gap-3">
                                        <Badge className="bg-blue-600">{mapping.control_id}</Badge>
                                        <div className="flex-1">
                                          <p className="font-medium text-gray-900 text-sm mb-1">
                                            {mapping.control_name}
                                          </p>
                                          <p className="text-sm text-gray-700">
                                            {mapping.policy_alignment}
                                          </p>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            </div>
                          </div>
                        </TabsContent>

                        {/* Review Tab */}
                        <TabsContent value="review" className="mt-0">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Schedule</h3>
                            <Card className="border-l-4 border-l-purple-500">
                              <CardContent className="pt-6">
                                <div className="grid gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-gray-600 mb-1">Review Frequency</p>
                                    <p className="text-base text-gray-900">{policyDoc.sections.review_schedule.frequency}</p>
                                  </div>
                                  <Separator />
                                  <div>
                                    <p className="text-sm font-medium text-gray-600 mb-1">Responsible Party</p>
                                    <p className="text-base text-gray-900">{policyDoc.sections.review_schedule.responsible_party}</p>
                                  </div>
                                  <Separator />
                                  <div>
                                    <p className="text-sm font-medium text-gray-600 mb-1">Approval Authority</p>
                                    <p className="text-base text-gray-900">{policyDoc.sections.review_schedule.approval_authority}</p>
                                  </div>
                                  <Separator />
                                  <div>
                                    <p className="text-sm font-medium text-gray-600 mb-1">Review Date</p>
                                    <p className="text-base text-gray-900">{policyDoc.review_date}</p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>

                            {metadata?.generation_notes && (
                              <div className="mt-6">
                                <h4 className="text-sm font-semibold text-gray-900 mb-2">Generation Notes</h4>
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                  <p className="text-sm text-gray-700">{metadata.generation_notes}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </TabsContent>
                      </ScrollArea>
                    </Tabs>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
