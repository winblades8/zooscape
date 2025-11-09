import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import {
  insertBeatInspectionSchema,
  type BeatInspection,
  type InsertBeatInspection,
} from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Save, Send } from "lucide-react";

// Add this helper near the top (after imports)
async function saveInspection(
  values: any,
  opts: { id?: string; animal?: string; submit?: boolean }
) {
  const body = {
    ...values,
    animal: opts.animal, // per-lion separation
    status: opts.submit ? "submitted" : values.status ?? "draft",
  };

  const res = await apiRequest(
    opts.id ? "PUT" : "POST",
    opts.id ? `/api/beat-inspections/${opts.id}` : "/api/beat-inspections",
    body
  );
  if (!res.ok) throw new Error("Failed to save inspection");
  return res.json();
}

interface BeatInspectionFormProps {
  initialData?: BeatInspection | null;
  animal?: string; // per-lion
}

// Only pick fields that belong to InsertBeatInspection to satisfy TS
function buildDefaults(
  initialData: BeatInspection | null | undefined,
  userId?: string
): Partial<InsertBeatInspection> {
  const picked: Partial<InsertBeatInspection> = {
    userId,
    date: new Date(),
    status: "draft",
  };

  if (initialData) {
    const {
      checkedList,
      houseCleaned,
      wasteDisposal,
      footbathMaintained,
      disinfectionFollowed,
      pestControlFollowed,
      machineryWorking,
      beatRemarks,
      officerRemarks,
      vetRemarks,
      directorRemarks,
      status,
      date,
    } = initialData as any;

    Object.assign(picked, {
      checkedList,
      houseCleaned,
      wasteDisposal,
      footbathMaintained,
      disinfectionFollowed,
      pestControlFollowed,
      machineryWorking,
      beatRemarks,
      officerRemarks,
      vetRemarks,
      directorRemarks,
      status: status ?? "draft",
      date: date ? new Date(date) : new Date(),
    });
  }

  return picked;
}

export default function BeatInspectionForm({ initialData, animal }: BeatInspectionFormProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<InsertBeatInspection>({
    resolver: zodResolver(insertBeatInspectionSchema.partial()),
    defaultValues: buildDefaults(initialData, user?.id),
  });

  
  const saveAndSync = async (data: InsertBeatInspection, submit: boolean) => {
    try {
      const saved = await saveInspection(data, {
        id: initialData?.id,
        animal: animal?.toLowerCase(),
        submit,
      });

      
      const todayKey = [`/api/beat-inspections/today?animal=${animal ?? ""}`, animal];
      queryClient.setQueryData(todayKey, saved);
      queryClient.invalidateQueries({ queryKey: todayKey });

      
      queryClient.invalidateQueries({ queryKey: ["/api/beat-inspections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });

      toast({
        title: "Success",
        description: submit ? "Inspection submitted" : "Draft saved",
      });
    } catch (e) {
      toast({
        title: "Error",
        description: "Failed to save inspection",
        variant: "destructive",
      });
    }
  };

  const handleSaveDraft = () => handleSubmit((data) => saveAndSync(data, false))();
  const handleSubmitForm = () => handleSubmit((data) => saveAndSync(data, true))();

  const inspectionQuestions = [
    { id: "checkedList", question: "1. Have you checked the completed list of zoo keepers?" },
    { id: "houseCleaned", question: "2. Has the house enclosure been cleaned thoroughly?" },
    { id: "wasteDisposal", question: "3. Are solid waste disposal protocols followed?" },
    { id: "footpathMaintained", question: "4. Is the footpath maintained?" },
    { id: "disinfectionFollowed", question: "5. Has the disinfection protocol been followed?" },
    { id: "pestControlFollowed", question: "6. Are rodent/insect control protocols being followed?" },
  ] as const;

  return (
    <form className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">Beat In-charge Check List</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {inspectionQuestions.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900 flex-1 mr-4">{item.question}</span>
              <RadioGroup
                value={watch(item.id as keyof InsertBeatInspection)?.toString()}
                onValueChange={(value) =>
                  setValue(item.id as keyof InsertBeatInspection, value === "true")
                }
                className="flex space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="true" id={`${item.id}-yes`} />
                  <Label htmlFor={`${item.id}-yes`}>Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="false" id={`${item.id}-no`} />
                  <Label htmlFor={`${item.id}-no`}>No</Label>
                </div>
              </RadioGroup>
            </div>
          ))}

          <div className="p-4 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-900 block mb-3">
              The machinery/equipment of 7 houses is working properly.
            </span>
            <RadioGroup
              value={watch("machineryWorking")?.toString()}
              onValueChange={(value) => setValue("machineryWorking", value === "true")}
              className="flex space-x-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="true" id="machinery-working-yes" />
                <Label htmlFor="machinery-working-yes">Yes</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="false" id="machinery-working-no" />
                <Label htmlFor="machinery-working-no">No</Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

<Card>
  <CardHeader>
    <CardTitle className="text-lg font-semibold text-gray-900">Remarks Section</CardTitle>
  </CardHeader>
  <CardContent className="space-y-4">
    <div className="border border-gray-200 p-4 rounded-lg">
      <Label htmlFor="beat-remarks" className="text-sm font-medium text-gray-700 mb-2 block">
        Please enter the name of Beat-in-charge 
      </Label>
      <Textarea
        id="beat-remarks"
        rows={3}
        placeholder="Please enter your name"
        className="w-full"
        required
        {...register("beatRemarks", { required: "Beat-in-charge name is required" })}
      />
    </div>
          

          <div className="border border-gray-200 p-4 rounded-lg">
            <Label htmlFor="officer-remarks" className="text-sm font-medium text-gray-700 mb-2 block">
              Remarks - Range Officer
            </Label>
            <Textarea id="officer-remarks" {...register("officerRemarks")} rows={3} placeholder="Officer remarks..." className="w-full" />
          </div>

          <div className="border border-gray-200 p-4 rounded-lg">
            <Label htmlFor="vet-remarks" className="text-sm font-medium text-gray-700 mb-2 block">
              Remarks - Veterinary Officer
            </Label>
            <Textarea id="vet-remarks" {...register("vetRemarks")} rows={3} placeholder="Veterinary officer remarks..." className="w-full" />
          </div>

          {/* <div className="border border-gray-200 p-4 rounded-lg">
            <Label htmlFor="director-remarks" className="text-sm font-medium text-gray-700 mb-2 block">
              Remarks - Deputy Director
            </Label>
            <Textarea id="director-remarks" {...register("directorRemarks")} rows={3} placeholder="Deputy director remarks..." className="w-full" />
          </div> */}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50 rounded-lg">
        <Button type="button" variant="outline" onClick={handleSaveDraft} disabled={false}>
          <Save className="w-4 h-4 mr-2" />
          Save Draft
        </Button>
        <div className="flex space-x-3">
          <Button
            type="button"
            onClick={handleSubmitForm}
            className="bg-zoo-secondary hover:bg-zoo-secondary/90"
            disabled={false}
          >
            <Send className="w-4 h-4 mr-2" />
            Submit Inspection
          </Button>
        </div>
      </div>
      </form>
  );
}