import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react"; // ADD THIS IMPORT
import { insertDailyChecklistSchema, type DailyChecklist, } from "@shared/schema";
//import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Save, Send } from "lucide-react";
import { z } from "zod";
import React from "react";

const formSchema = insertDailyChecklistSchema.extend({
  id: z.string().optional(),
  animal: z.string().optional(),
  feedDetails: z.string().optional(),
  waterDetails: z.string().optional(),
  stoolDetails: z.string().optional(),
  urinationDetails: z.string().optional(),
  birthDetails: z.string().optional(),
  heatDetails: z.string().optional(),
  deathDetails: z.string().optional(),
  sicknessDetails: z.string().optional(),
  behaviorDetails: z.string().optional(),
  medicationRemarks: z.string().optional(),
});
type FormValues = z.infer<typeof formSchema>;

interface DailyChecklistFormProps {
  initialData?: DailyChecklist | null;
  animal?: string|null; 
}
export default function DailyChecklistForm({ initialData, animal }: DailyChecklistFormProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const safeUser = (user as any) || {};
  const safeAnimal = (animal ?? undefined);

  const {
    register,
    handleSubmit: onFormSubmit,
    setValue,
    watch,
    formState: { errors },
    reset // ADD THIS
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema.partial()),
    defaultValues: {
      userId: safeUser?.id,
      date: new Date(),
      status: "draft",
      animal: safeAnimal,
      ...(initialData ? { id: initialData.id, dutyInstructions: (initialData as any).dutyInstructions } : {}),
    },
  });

  useEffect(() => {
 if (initialData) {
      const tasksMap = (initialData.animalTasks as Record<string, any> | null) || {};
      const animalSpecificData = safeAnimal ? (tasksMap[safeAnimal] || {}) : {};
      reset({
        userId: safeUser.id,
        date: new Date(),
        status: initialData.status,
        feedEaten: animalSpecificData.feedEaten,
        waterDrunk: animalSpecificData.waterDrunk,
        stoolPassed: animalSpecificData.stoolPassed,
        urinated: animalSpecificData.urinated,
        childBorn: animalSpecificData.childBorn,
        femaleInHeat: animalSpecificData.femaleInHeat,
        animalDied: animalSpecificData.animalDied,
        animalSick: animalSpecificData.animalSick,
        strangeBehavior: animalSpecificData.strangeBehavior,
        feedDetails: (initialData as any).feedDetails,
        waterDetails: (initialData as any).waterDetails,
        stoolDetails: (initialData as any).stoolDetails,
        urinationDetails: (initialData as any).urinationDetails,
        birthDetails: (initialData as any).birthDetails,
        heatDetails: (initialData as any).heatDetails,
        deathDetails: (initialData as any).deathDetails,
        sicknessDetails: (initialData as any).sicknessDetails,
        behaviorDetails: (initialData as any).behaviorDetails,
        medicationRemarks: (initialData as any).medicationRemarks,
        id: initialData.id,
        animal: safeAnimal,
      });
    } else {
      reset({ userId: safeUser.id, date: new Date(), status: "draft", animal: safeAnimal });
    }
  }, [initialData, reset, safeUser.id, safeAnimal]);
// Replace the saveMutation with this improved version:
const saveMutation = useMutation({
  mutationFn: async (data: FormValues) => {
    // Assumes `user`, `animal`, `initialData` are already in scope in this file
    const safeUser = user ?? { id: "mock-user-id" as string };
    const safeAnimal = animal ?? undefined;

    const animalTasks =
      safeAnimal
        ? {
            [safeAnimal]: {
              feedEaten: data.feedEaten === true,
              waterDrunk: data.waterDrunk === true,
              stoolPassed: data.stoolPassed === true,
              urinated: data.urinated === true,
              childBorn: data.childBorn === true,
              femaleInHeat: data.femaleInHeat === true,
              animalDied: data.animalDied === true,
              animalSick: data.animalSick === true,
              strangeBehavior: data.strangeBehavior === true,
            },
          }
        : {};

    // Mirror to top-level flags so progress UI updates correctly
    const selected = safeAnimal ? animalTasks[safeAnimal] : undefined;

    const payload = {
      userId: safeUser.id,
      status: data.status,
      dutyInstructions: data.dutyInstructions || "",
      animalTasks,

      // top-level summary flags
      feedEaten: selected?.feedEaten ?? data.feedEaten ?? null,
      waterDrunk: selected?.waterDrunk ?? data.waterDrunk ?? null,
      stoolPassed: selected?.stoolPassed ?? data.stoolPassed ?? null,
      urinated: selected?.urinated ?? data.urinated ?? null,
      childBorn: selected?.childBorn ?? data.childBorn ?? null,
      femaleInHeat: selected?.femaleInHeat ?? data.femaleInHeat ?? null,
      animalDied: selected?.animalDied ?? data.animalDied ?? null,
      animalSick: selected?.animalSick ?? data.animalSick ?? null,
      strangeBehavior: selected?.strangeBehavior ?? data.strangeBehavior ?? null,
    };

    const url = initialData?.id
      ? `/api/daily-checklists/${initialData.id}`
      : `/api/daily-checklists`;
    const method = initialData?.id ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error((await res.text()) || "Failed to save checklist");
    return res.json();
  },
  onSuccess: (saved) => {
    // keep cache in sync so UI updates immediately
    queryClient.setQueryData(["/api/daily-checklists/today", animal], saved);
    queryClient.invalidateQueries({ queryKey: ["/api/daily-checklists"] });
    toast({ title: "Success", description: "Daily checklist saved" });
  },
  onError: (err: any) => {
    console.error("Mutation error:", err);
    toast({
      title: "Error",
      description: "Failed to save checklist. Please try again.",
      variant: "destructive",
    });
  },
});

  const onSubmit = (data: FormValues, status: "draft" | "submitted") => {
    saveMutation.mutate({ ...data, status });
  };

  const handleSaveDraft = () => {
    onFormSubmit((data) => onSubmit(data, "draft"))();
  };

  const handleSubmitForm = () => {
    onFormSubmit((data) => onSubmit(data, "submitted"))();
  };

  return (
    <form className="space-y-8">
      {/* Section 1: Animal Feeding */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            1. Regarding the Feed
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  1.1 Have the animals eaten the entire feed?
                </Label>
                <RadioGroup
                  value={watch("feedEaten")?.toString()}
                  onValueChange={(value) => setValue("feedEaten", value === "true")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="true" id="feed-eaten-yes" />
                    <Label htmlFor="feed-eaten-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="false" id="feed-eaten-no" />
                    <Label htmlFor="feed-eaten-no">No</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div>
                <Label htmlFor="feed-details" className="text-sm font-medium text-gray-700 mb-2 block">
                  1.2 If not, details on the animal
                </Label>
                <Textarea
                  id="feed-details"
                  {...register("feedDetails")}
                  rows={3}
                  placeholder="Enter details..."
                  className="w-full"
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  2.1 Have the animals drunk water?
                </Label>
                <RadioGroup
                  value={watch("waterDrunk")?.toString()}
                  onValueChange={(value) => setValue("waterDrunk", value === "true")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="true" id="water-drunk-yes" />
                    <Label htmlFor="water-drunk-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="false" id="water-drunk-no" />
                    <Label htmlFor="water-drunk-no">No</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div>
                <Label htmlFor="water-details" className="text-sm font-medium text-gray-700 mb-2 block">
                  2.2 If not, name and details of the animal
                </Label>
                <Textarea
                  id="water-details"
                  {...register("waterDetails")}
                  rows={3}
                  placeholder="Enter details..."
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Health Monitoring */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            3. Stool/Zone/Vomit etc.
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  3.1 Have all animals passed stool?
                </Label>
                <RadioGroup
                  value={watch("stoolPassed")?.toString()}
                  onValueChange={(value) => setValue("stoolPassed", value === "true")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="true" id="stool-passed-yes" />
                    <Label htmlFor="stool-passed-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="false" id="stool-passed-no" />
                    <Label htmlFor="stool-passed-no">No</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div>
                <Label htmlFor="stool-details" className="text-sm font-medium text-gray-700 mb-2 block">
                  3.2 If not, name and details of the animal
                </Label>
                <Textarea
                  id="stool-details"
                  {...register("stoolDetails")}
                  rows={3}
                  placeholder="Enter details..."
                  className="w-full"
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  3.5 Have the animals urinated?
                </Label>
                <RadioGroup
                  value={watch("urinated")?.toString()}
                  onValueChange={(value) => setValue("urinated", value === "true")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="true" id="urinated-yes" />
                    <Label htmlFor="urinated-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="false" id="urinated-no" />
                    <Label htmlFor="urinated-no">No</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div>
                <Label htmlFor="urination-details" className="text-sm font-medium text-gray-700 mb-2 block">
                  3.6 If not, details of the animal or any other remarks
                </Label>
                <Textarea
                  id="urination-details"
                  {...register("urinationDetails")}
                  rows={3}
                  placeholder="Enter details..."
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Breeding */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            4. Regarding Breeding
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  4.1 Has a child been born?
                </Label>
                <RadioGroup
                  value={watch("childBorn")?.toString()}
                  onValueChange={(value) => setValue("childBorn", value === "true")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="true" id="child-born-yes" />
                    <Label htmlFor="child-born-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="false" id="child-born-no" />
                    <Label htmlFor="child-born-no">No</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div>
                <Label htmlFor="birth-details" className="text-sm font-medium text-gray-700 mb-2 block">
                  4.2 If yes, details of the animal
                </Label>
                <Textarea
                  id="birth-details"
                  {...register("birthDetails")}
                  rows={3}
                  placeholder="Enter animal details, birth time, condition..."
                  className="w-full"
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  4.5 Is the female in heat?
                </Label>
                <RadioGroup
                  value={watch("femaleInHeat")?.toString()}
                  onValueChange={(value) => setValue("femaleInHeat", value === "true")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="true" id="female-heat-yes" />
                    <Label htmlFor="female-heat-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="false" id="female-heat-no" />
                    <Label htmlFor="female-heat-no">No</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div>
                <Label htmlFor="heat-details" className="text-sm font-medium text-gray-700 mb-2 block">
                  4.6 Details if any
                </Label>
                <Textarea
                  id="heat-details"
                  {...register("heatDetails")}
                  rows={3}
                  placeholder="Enter details..."
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 4: Death Records */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            5. Regarding Death
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  5.1 Has any animal died?
                </Label>
                <RadioGroup
                  value={watch("animalDied")?.toString()}
                  onValueChange={(value) => setValue("animalDied", value === "true")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="true" id="animal-died-yes" />
                    <Label htmlFor="animal-died-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="false" id="animal-died-no" />
                    <Label htmlFor="animal-died-no">No</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div>
                <Label htmlFor="death-details" className="text-sm font-medium text-gray-700 mb-2 block">
                  5.2 If there is death, details and number of animals
                </Label>
                <Textarea
                  id="death-details"
                  {...register("deathDetails")}
                  rows={3}
                  placeholder="Enter details of deceased animals..."
                  className="w-full"
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  6.1 Is the animal sick, injured or lethargic?
                </Label>
                <RadioGroup
                  value={watch("animalSick")?.toString()}
                  onValueChange={(value) => setValue("animalSick", value === "true")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="true" id="animal-sick-yes" />
                    <Label htmlFor="animal-sick-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="false" id="animal-sick-no" />
                    <Label htmlFor="animal-sick-no">No</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div>
                <Label htmlFor="sickness-details" className="text-sm font-medium text-gray-700 mb-2 block">
                  6.2 Details if any
                </Label>
                <Textarea
                  id="sickness-details"
                  {...register("sicknessDetails")}
                  rows={3}
                  placeholder="Enter health concerns..."
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 5: Behavior & Medication */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            6. Animal Behavior & Medication
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">
              6.3 Is the animal behaving strangely?
            </Label>
            <RadioGroup
              value={watch("strangeBehavior")?.toString()}
              onValueChange={(value) => setValue("strangeBehavior", value === "true")}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="true" id="strange-behavior-yes" />
                <Label htmlFor="strange-behavior-yes">Yes</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="false" id="strange-behavior-no" />
                <Label htmlFor="strange-behavior-no">No</Label>
              </div>
            </RadioGroup>
          </div>
          
          <div>
            <Label htmlFor="behavior-details" className="text-sm font-medium text-gray-700 mb-2 block">
              6.4 If yes then details
            </Label>
            <Textarea
              id="behavior-details"
              {...register("behaviorDetails")}
              rows={3}
              placeholder="Describe unusual behavior..."
              className="w-full"
            />
          </div>
          
          <div>
            <Label htmlFor="medication-remarks" className="text-sm font-medium text-gray-700 mb-2 block">
              6.5 Any other remarks regarding medication given to the animal
            </Label>
            <Textarea
              id="medication-remarks"
              {...register("medicationRemarks")}
              rows={3}
              placeholder="Enter medication details and observations..."
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Section 6: Duty Remarks */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            7. Regarding Duty
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="duty-instructions" className="text-sm font-medium text-gray-700 mb-2 block">
              7.1 If the keeper has a rest tomorrow, are there any necessary instructions for the reliever?
            </Label>
            <Textarea
              id="duty-instructions"
              {...register("dutyInstructions")}
              rows={4}
              placeholder="Enter instructions for relief keeper..."
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Digital Signature */}
 <Card className="border-2 border-emerald-700 bg-emerald-100">
  <CardHeader>
    <CardTitle className="text-lg font-semibold text-gray-900">
      Signature
    </CardTitle>
  </CardHeader>
  <CardContent>
    <div className="space-y-3">
      <Label htmlFor="keeper-name" className="text-sm font-medium text-gray-900">
        Please enter Keeper Name <span className="text-red-600">*</span>
      </Label>
      <input
        id="keeper-name"
        type="text"
        placeholder="Enter your name"
        className="w-full px-3 py-2 rounded-md border border-emerald-700 bg-white
                   focus:outline-none focus:ring-2 focus:ring-emerald-700"
        required
        defaultValue={
          typeof window !== "undefined" ? localStorage.getItem("daily:keeperName") ?? "" : ""
        }
        onChange={(e) => {
          localStorage.setItem("daily:keeperName", e.target.value);
        }}
      />
      <div className="text-xs text-gray-700">
        Date & Time: {new Date().toLocaleDateString()} - {new Date().toLocaleTimeString()}
      </div>
    </div>
  </CardContent>
</Card>

      {/* Form Actions */}
      <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50 rounded-lg">
        <Button
          type="button"
          variant="outline"
          onClick={handleSaveDraft}
          disabled={saveMutation.isPending}
        >
          <Save className="w-4 h-4 mr-2" />
          Save Draft
        </Button>
        <div className="flex space-x-3">
          <Button
            type="button"
            onClick={handleSubmitForm}
            className="bg-zoo-primary hover:bg-zoo-primary/90"
            disabled={saveMutation.isPending}
          >
            <Send className="w-4 h-4 mr-2" />
            Submit Checklist
          </Button>
        </div>
      </div>
    </form>
  );
}
