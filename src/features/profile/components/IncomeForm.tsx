import { useState } from "react";
import type { Profile } from "@/api/endpoints/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormField } from "@/components/shared/FormField";
import { Select } from "@/components/ui/select";

interface IncomeFormProps {
  profile: Profile;
}

export function IncomeForm({ profile }: IncomeFormProps) {
  const [formData, setFormData] = useState({
    employmentType: profile.employmentType || "full-time",
    employerName: profile.employerName || "",
    jobTitle: profile.jobTitle || "",
    annualIncome: profile.annualIncome?.toString() || "",
    payFrequency: profile.payFrequency || "monthly",
    nextPayDate: profile.nextPayDate || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement save logic
    console.log("Save income details:", formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">Income Details</h3>
        <Button type="submit" className="gap-2">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Save Changes
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="employmentType" label="Employment Type">
          <Select name="employmentType" value={formData.employmentType} onValueChange={handleChange as any}>
            <Select.Option value="full-time">Full-time</Select.Option>
            <Select.Option value="part-time">Part-time</Select.Option>
            <Select.Option value="contract">Contract</Select.Option>
            <Select.Option value="freelance">Freelance</Select.Option>
            <Select.Option value="self-employed">Self-employed</Select.Option>
            <Select.Option value="unemployed">Unemployed</Select.Option>
            <Select.Option value="student">Student</Select.Option>
            <Select.Option value="retired">Retired</Select.Option>
          </Select>
        </FormField>
        <FormField name="payFrequency" label="Pay Frequency">
          <Select name="payFrequency" value={formData.payFrequency} onValueChange={handleChange as any}>
            <Select.Option value="weekly">Weekly</Select.Option>
            <Select.Option value="bi-weekly">Bi-weekly</Select.Option>
            <Select.Option value="monthly">Monthly</Select.Option>
            <Select.Option value="quarterly">Quarterly</Select.Option>
            <Select.Option value="annually">Annually</Select.Option>
          </Select>
        </FormField>
        <FormField name="employerName" label="Employer Name">
          <Input
            name="employerName"
            value={formData.employerName}
            onChange={handleChange}
            placeholder="Enter employer name"
          />
        </FormField>
        <FormField name="jobTitle" label="Job Title">
          <Input
            name="jobTitle"
            value={formData.jobTitle}
            onChange={handleChange}
            placeholder="Enter job title"
          />
        </FormField>
        <FormField name="annualIncome" label="Annual Income">
          <Input
            name="annualIncome"
            type="number"
            value={formData.annualIncome}
            onChange={handleChange}
            placeholder="Enter annual income"
          />
        </FormField>
        <FormField name="nextPayDate" label="Next Pay Date">
          <Input
            name="nextPayDate"
            type="date"
            value={formData.nextPayDate}
            onChange={handleChange}
          />
        </FormField>
      </div>
    </form>
  );
}