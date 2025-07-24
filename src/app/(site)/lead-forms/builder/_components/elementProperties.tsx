import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Trash2, ChevronLeft, AlertCircle, ExternalLink, Link2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import GoogleCalendarSyncButton from './googleCalendarSyncButton';
import OutlookCalendarSyncButton from './outlookCalendarSyncButton';
import { useToast } from '@/components/ui/use-toast';
import { useApiMutation, useApiQuery } from '@/hooks/useApi';
import { useErrorToast } from '@/hooks/useErrorToast';
import { Response } from '@/interfaces/response';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useState, useEffect, useRef } from 'react';
import { TeamSummary } from '@/interfaces/team';
import Link from 'next/link';

interface GoogleMeetLinkResponse {
  meetLink: string;
}

interface GoogleCalendarConnection {
  isActive: boolean;
  email: string;
}

export type ElementType = {
  id: string;
  type: 'text' | 'email' | 'multipleChoice' | 'phone' | 'calendar' | 'address' | 'select';
  label: string;
  required: boolean;
  placeholder?: string;
  options?: string[];
  isLink?: boolean;
  linkTarget?: string;
  linkUrl?: string;
  addressConfig?: {
    showStreet2?: boolean;
    requireState?: boolean;
    requireZip?: boolean;
    requireCountry?: boolean;
  };
  calendarConfig?: {
    duration: number;
    description: string;
    availableDays: number[];
    availableHours: {
      start: string;
      end: string;
    };
    locationType?: 'google' | 'zoom' | 'phone' | 'none';
    locationValue?: string;
    teamScheduling?: {
      enabled: boolean;
      teamId?: string;
    };
  };
};

interface ElementPropertiesProps {
  element: ElementType;
  onUpdate: (id: string, updates: Partial<ElementType>) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

export function ElementProperties({ element, onUpdate, onDelete, onBack }: ElementPropertiesProps) {
  const { toast } = useToast();
  const showErrorToast = useErrorToast();
  const [lastLocationTypeChange, setLastLocationTypeChange] = useState<number>(0);
  const pendingLinkGenerationRef = useRef<boolean>(false);
  const [previousMeetLink, setPreviousMeetLink] = useState<string | undefined>(undefined);

  // Check if Google Calendar is connected
  const { data: calendarConnection } = useApiQuery<Response<GoogleCalendarConnection>>(
    ['google-calendar'],
    '/settings/google-calendar',
  );

  // Fetch teams for dropdown
  const { data: teamsData, isLoading: isLoadingTeams } = useApiQuery<Response<TeamSummary[]>>(
    ['teams-owned'],
    '/teams/owned',
  );

  const isGoogleCalendarConnected = !!calendarConnection?.data?.isActive;

  // Store the previous Google Meet link whenever the element or its locationValue changes
  useEffect(() => {
    if (
      element.calendarConfig?.locationType === 'google' &&
      element.calendarConfig?.locationValue &&
      element.calendarConfig.locationValue.includes('meet.google.com')
    ) {
      setPreviousMeetLink(element.calendarConfig.locationValue);
    }
  }, [element.calendarConfig?.locationValue, element.calendarConfig?.locationType]);

  const { mutate: generateMeetLink, isPending: isGeneratingMeetLink } = useApiMutation<
    Response<GoogleMeetLinkResponse>
  >('/settings/google-calendar/meet-link', 'POST', {
    onSuccess: (response) => {
      pendingLinkGenerationRef.current = false;
      if (response?.data?.meetLink) {
        onUpdate(element.id, {
          calendarConfig: {
            duration: element.calendarConfig?.duration || 30,
            description: element.calendarConfig?.description || '',
            availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
            availableHours: element.calendarConfig?.availableHours || {
              start: '09:00',
              end: '17:00',
            },
            locationType: 'google',
            locationValue: response.data.meetLink,
          },
        });
        setPreviousMeetLink(response.data.meetLink);
        toast({
          title: 'Meet Link Generated',
          description: 'A valid Google Meet link has been created.',
        });
      }
    },
    onError: (err) => {
      pendingLinkGenerationRef.current = false;
      showErrorToast(err);
      // Fallback to random string generation if API fails
      const fallbackLink = 'https://meet.google.com/' + Math.random().toString(36).substring(2, 10);
      onUpdate(element.id, {
        calendarConfig: {
          duration: element.calendarConfig?.duration || 30,
          description: element.calendarConfig?.description || '',
          availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
          availableHours: element.calendarConfig?.availableHours || {
            start: '09:00',
            end: '17:00',
          },
          locationType: 'google',
          locationValue: fallbackLink,
        },
      });
      setPreviousMeetLink(fallbackLink);
      toast({
        title: 'Using Fallback Link',
        description: 'Could not generate official Google Meet link. Using a fallback method.',
        variant: 'destructive',
      });
    },
  });

  // Function to generate a new meet link with throttling
  const handleGenerateMeetLink = (title: string) => {
    // Prevent repeated calls if already generating or recently selected
    if (pendingLinkGenerationRef.current || isGeneratingMeetLink) {
      return;
    }

    // Throttle API calls - only allow once every 2 seconds
    const now = Date.now();
    if (now - lastLocationTypeChange < 2000) {
      return;
    }

    pendingLinkGenerationRef.current = true;
    setLastLocationTypeChange(now);

    generateMeetLink({
      params: {},
      body: {
        title: title || 'Meeting',
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b -mt-4 -mx-4 p-4 bg-background sticky top-0">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onBack} className="h-8 px-2">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div>
            <h4 className="text-sm font-medium">Edit Element</h4>
            <p className="text-xs text-muted-foreground">{element.type}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(element.id)}
          className="h-8 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-6 px-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Field Label</Label>
          <Input
            value={element.label}
            onChange={(e) => onUpdate(element.id, { label: e.target.value })}
            className="bg-background transition-colors"
            placeholder="Enter field label"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Placeholder Text</Label>
          <Input
            value={element.placeholder || ''}
            onChange={(e) => onUpdate(element.id, { placeholder: e.target.value })}
            className="bg-background transition-colors"
            placeholder="Enter placeholder text"
          />
        </div>

        {(element.type === 'email' || element.type === 'phone') && (
          <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium cursor-pointer">Required Field</Label>
              <p className="text-sm text-muted-foreground">Make this field mandatory</p>
            </div>
            <Switch
              checked={element.required}
              onCheckedChange={(checked) => onUpdate(element.id, { required: checked })}
            />
          </div>
        )}

        {element.type === 'text' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium cursor-pointer">Make Field a Link</Label>
                <p className="text-sm text-muted-foreground">Convert this text field into a clickable link</p>
              </div>
              <Switch
                checked={element.isLink}
                onCheckedChange={(checked) =>
                  onUpdate(element.id, {
                    isLink: checked,
                    linkTarget: checked ? element.linkTarget || '_blank' : undefined,
                    linkUrl: checked ? element.linkUrl || '' : undefined,
                    required: checked ? false : element.required,
                  })
                }
              />
            </div>

            {!element.isLink && (
              <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium cursor-pointer">Required Field</Label>
                  <p className="text-sm text-muted-foreground">Make this field mandatory</p>
                </div>
                <Switch
                  checked={element.required}
                  onCheckedChange={(checked) => onUpdate(element.id, { required: checked })}
                />
              </div>
            )}

            {element.isLink && (
              <>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Link URL</Label>
                  <Input
                    type="url"
                    value={element.linkUrl || ''}
                    onChange={(e) => onUpdate(element.id, { linkUrl: e.target.value })}
                    className="bg-background transition-colors"
                    placeholder="https://example.com"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter the URL where this link should direct to
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Link Target</Label>
                  <Select
                    value={element.linkTarget || '_blank'}
                    onValueChange={(value) => onUpdate(element.id, { linkTarget: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select target behavior" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_blank">New Tab (_blank)</SelectItem>
                      <SelectItem value="_self">Same Tab (_self)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Choose how the link should open when clicked
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {element.type === 'calendar' ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Meeting Duration</Label>
              <Select
                value={element.calendarConfig?.duration?.toString() || '30'}
                onValueChange={(value) =>
                  onUpdate(element.id, {
                    calendarConfig: {
                      duration: parseInt(value),
                      description: element.calendarConfig?.description || '',
                      availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
                      availableHours: element.calendarConfig?.availableHours || {
                        start: '09:00',
                        end: '17:00',
                      },
                      locationType: element.calendarConfig?.locationType,
                      locationValue: element.calendarConfig?.locationValue,
                    },
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                All times and scheduling will use your timezone setting from your account settings.
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Available Days</Label>
              <div className="flex flex-wrap gap-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => {
                  const availableDays = element.calendarConfig?.availableDays || [1, 2, 3, 4, 5];
                  return (
                    <Button
                      key={day}
                      type="button"
                      variant={availableDays.includes(index) ? 'default' : 'outline'}
                      onClick={() => {
                        const newDays = availableDays.includes(index)
                          ? availableDays.filter((d) => d !== index)
                          : [...availableDays, index];
                        onUpdate(element.id, {
                          calendarConfig: {
                            duration: element.calendarConfig?.duration || 30,
                            description: element.calendarConfig?.description || '',
                            availableDays: newDays,
                            availableHours: element.calendarConfig?.availableHours || {
                              start: '09:00',
                              end: '17:00',
                            },
                            locationType: element.calendarConfig?.locationType,
                            locationValue: element.calendarConfig?.locationValue,
                          },
                        });
                      }}
                    >
                      {day}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Available Hours</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="time"
                    value={element.calendarConfig?.availableHours?.start || '09:00'}
                    onChange={(e) =>
                      onUpdate(element.id, {
                        calendarConfig: {
                          duration: element.calendarConfig?.duration || 30,
                          description: element.calendarConfig?.description || '',
                          availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
                          availableHours: {
                            start: e.target.value,
                            end: element.calendarConfig?.availableHours?.end || '17:00',
                          },
                          locationType: element.calendarConfig?.locationType,
                          locationValue: element.calendarConfig?.locationValue,
                        },
                      })
                    }
                  />
                  <span>to</span>
                  <Input
                    type="time"
                    value={element.calendarConfig?.availableHours?.end || '17:00'}
                    onChange={(e) =>
                      onUpdate(element.id, {
                        calendarConfig: {
                          duration: element.calendarConfig?.duration || 30,
                          description: element.calendarConfig?.description || '',
                          availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
                          availableHours: {
                            start: element.calendarConfig?.availableHours?.start || '09:00',
                            end: e.target.value,
                          },
                          locationType: element.calendarConfig?.locationType,
                          locationValue: element.calendarConfig?.locationValue,
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Meeting Description</Label>
              <Textarea
                value={element.calendarConfig?.description || ''}
                onChange={(e) =>
                  onUpdate(element.id, {
                    calendarConfig: {
                      duration: element.calendarConfig?.duration || 30,
                      description: e.target.value,
                      availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
                      availableHours: element.calendarConfig?.availableHours || {
                        start: '09:00',
                        end: '17:00',
                      },
                      locationType: element.calendarConfig?.locationType,
                      locationValue: element.calendarConfig?.locationValue,
                    },
                  })
                }
                className="bg-background transition-colors min-h-[100px]"
                placeholder="Enter a description of the meeting"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Meeting Location</Label>
              <Select
                value={element.calendarConfig?.locationType || 'none'}
                onValueChange={(value) => {
                  const locationType = value as 'google' | 'zoom' | 'phone' | 'none';
                  let locationValue = ''; // Always start with an empty value

                  // Update last change timestamp to prevent spam
                  setLastLocationTypeChange(Date.now());

                  // Handle Google Meet links
                  if (locationType === 'google') {
                    // If we have a previously stored Google Meet link, use it
                    if (previousMeetLink) {
                      locationValue = previousMeetLink;
                    }
                    // Otherwise, generate a new link if we're connected to Google Calendar
                    else if (isGoogleCalendarConnected) {
                      // Don't generate in the normal flow, defer it slightly to avoid race conditions
                      setTimeout(() => {
                        handleGenerateMeetLink(element.label || 'Meeting');
                      }, 100);
                    }
                  } else if (
                    locationType !== 'none' &&
                    element.calendarConfig?.locationType === locationType
                  ) {
                    // Only keep the existing value if the type hasn't changed
                    locationValue = element.calendarConfig?.locationValue || '';
                  }

                  onUpdate(element.id, {
                    calendarConfig: {
                      duration: element.calendarConfig?.duration || 30,
                      description: element.calendarConfig?.description || '',
                      availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
                      availableHours: element.calendarConfig?.availableHours || {
                        start: '09:00',
                        end: '17:00',
                      },
                      locationType: locationType,
                      locationValue: locationValue,
                    },
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select location type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No location</SelectItem>
                  <SelectItem value="google">Google Meet</SelectItem>
                  <SelectItem value="zoom">Zoom</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                {element.calendarConfig?.locationType === 'google'
                  ? 'Google Meet link will be automatically generated'
                  : element.calendarConfig?.locationType === 'zoom'
                  ? 'Enter your Zoom meeting link below'
                  : element.calendarConfig?.locationType === 'phone'
                  ? 'Enter the phone number for the call'
                  : 'No location will be added to the calendar event'}
              </p>
            </div>

            {element.calendarConfig?.locationType &&
              element.calendarConfig.locationType !== 'none' &&
              element.calendarConfig.locationType !== 'google' && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    {element.calendarConfig.locationType === 'zoom' ? 'Zoom Meeting Link' : 'Phone Number'}
                  </Label>
                  <Input
                    value={element.calendarConfig?.locationValue || ''}
                    onChange={(e) =>
                      onUpdate(element.id, {
                        calendarConfig: {
                          duration: element.calendarConfig?.duration || 30,
                          description: element.calendarConfig?.description || '',
                          availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
                          availableHours: element.calendarConfig?.availableHours || {
                            start: '09:00',
                            end: '17:00',
                          },
                          locationType: element.calendarConfig?.locationType,
                          locationValue: e.target.value,
                        },
                      })
                    }
                    className="bg-background transition-colors"
                    placeholder={
                      element.calendarConfig.locationType === 'zoom'
                        ? 'https://zoom.us/j/...'
                        : 'Enter phone number'
                    }
                  />
                </div>
              )}

            {element.calendarConfig?.locationType === 'google' && (
              <div className="space-y-4">
                {!isGoogleCalendarConnected && (
                  <Alert variant="destructive" className="bg-red-500/5 border border-red-200">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Your Google Calendar is not connected. Please connect your Google Calendar in Settings
                      to generate valid Google Meet links, or manually enter a meeting link below.
                    </AlertDescription>
                  </Alert>
                )}

                <div>
                  <Label className="text-sm font-medium">Google Meet Link</Label>
                  <div className="mt-1.5 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Input
                        value={element.calendarConfig?.locationValue || ''}
                        onChange={(e) =>
                          onUpdate(element.id, {
                            calendarConfig: {
                              duration: element.calendarConfig?.duration || 30,
                              description: element.calendarConfig?.description || '',
                              availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
                              availableHours: element.calendarConfig?.availableHours || {
                                start: '09:00',
                                end: '17:00',
                              },
                              locationType: element.calendarConfig?.locationType,
                              locationValue: e.target.value,
                            },
                          })
                        }
                        placeholder="https://meet.google.com/abc-defg-hij"
                        className="bg-background transition-colors"
                      />
                      {element.calendarConfig?.locationValue && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            window.open(element.calendarConfig?.locationValue, '_blank');
                          }}
                          className="flex-shrink-0"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {isGoogleCalendarConnected ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={(e) => {
                            e.preventDefault();
                            // Throttle API calls
                            if (!isGeneratingMeetLink && !pendingLinkGenerationRef.current) {
                              handleGenerateMeetLink(element.label || 'Meeting');
                            }
                          }}
                          disabled={isGeneratingMeetLink || pendingLinkGenerationRef.current}
                          className="flex-1"
                        >
                          <Link2 className="h-4 w-4 mr-2" />
                          {isGeneratingMeetLink || pendingLinkGenerationRef.current
                            ? 'Generating...'
                            : 'Generate Official Meet Link'}
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          type="button"
                          className="flex-1"
                          onClick={() => window.open('/settings', '_blank')}
                        >
                          <Link2 className="h-4 w-4 mr-2" />
                          Connect Google Calendar
                        </Button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground mt-2">
                    {isGoogleCalendarConnected
                      ? 'Generate an official Google Meet link for your meeting.'
                      : 'Connect your Google Calendar to auto-generate valid Meet links.'}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-4 border-t pt-4 mt-2">
              <div className="flex items-start flex-col justify-between">
                <div className="flex items-center justify-between w-full">
                  <Label className="text-sm font-medium flex gap-1 items-center">
                    Team Scheduling
                    <span className="inline-flex items-center justify-center rounded-full bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                      New
                    </span>
                  </Label>
                  <Switch
                    checked={element.calendarConfig?.teamScheduling?.enabled || false}
                    disabled={isLoadingTeams || teamsData?.data?.length === 0}
                    onCheckedChange={(checked) => {
                      // If turning on and teams exist, auto-select the first team
                      const firstTeamId =
                        teamsData?.data && teamsData.data.length > 0 ? teamsData.data[0].id : undefined;

                      // Always allow enabling/disabling the switch in the UI
                      onUpdate(element.id, {
                        calendarConfig: {
                          duration: element.calendarConfig?.duration || 30,
                          description: element.calendarConfig?.description || '',
                          availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
                          availableHours: element.calendarConfig?.availableHours || {
                            start: '09:00',
                            end: '17:00',
                          },
                          locationType: element.calendarConfig?.locationType,
                          locationValue: element.calendarConfig?.locationValue,
                          teamScheduling: {
                            enabled: checked,
                            // Auto-select first team when enabling, clear when disabling
                            teamId: checked
                              ? element.calendarConfig?.teamScheduling?.teamId || firstTeamId
                              : undefined,
                          },
                        },
                      });

                      // Notify the user of auto-selection if applicable
                      if (checked && firstTeamId && !element.calendarConfig?.teamScheduling?.teamId) {
                        const teamName = teamsData?.data?.find((team) => team.id === firstTeamId)?.name;
                        toast({
                          title: 'Team auto-selected',
                          description: `"${teamName}" has been selected for team scheduling.`,
                        });
                      }
                    }}
                  />
                </div>

                {!isLoadingTeams && teamsData?.data?.length === 0 && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    No teams available.{' '}
                    <Link href="/teams" className="text-primary underline">
                      Create a team
                    </Link>{' '}
                    first to enable team scheduling.
                  </p>
                )}
              </div>

              {element.calendarConfig?.teamScheduling?.enabled && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Select Team</Label>
                  <div className="space-y-4">
                    {isLoadingTeams ? (
                      <div className="flex items-center space-x-2 p-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-primary"></div>
                        <p className="text-sm text-muted-foreground">Loading teams...</p>
                      </div>
                    ) : teamsData?.data?.length ? (
                      <Select
                        value={element.calendarConfig.teamScheduling.teamId || ''}
                        onValueChange={(value) => {
                          if (value) {
                            onUpdate(element.id, {
                              calendarConfig: {
                                duration: element.calendarConfig?.duration || 30,
                                description: element.calendarConfig?.description || '',
                                availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
                                availableHours: element.calendarConfig?.availableHours || {
                                  start: '09:00',
                                  end: '17:00',
                                },
                                locationType: element.calendarConfig?.locationType,
                                locationValue: element.calendarConfig?.locationValue,
                                teamScheduling: {
                                  enabled: true,
                                  teamId: value,
                                },
                              },
                            });
                          } else {
                            // If no team is selected, disable team scheduling
                            onUpdate(element.id, {
                              calendarConfig: {
                                duration: element.calendarConfig?.duration || 30,
                                description: element.calendarConfig?.description || '',
                                availableDays: element.calendarConfig?.availableDays || [1, 2, 3, 4, 5],
                                availableHours: element.calendarConfig?.availableHours || {
                                  start: '09:00',
                                  end: '17:00',
                                },
                                locationType: element.calendarConfig?.locationType,
                                locationValue: element.calendarConfig?.locationValue,
                                teamScheduling: {
                                  enabled: false,
                                  teamId: value,
                                },
                              },
                            });
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a team" />
                        </SelectTrigger>
                        <SelectContent>
                          {teamsData?.data?.map((team) => (
                            <SelectItem key={team.id} value={team.id}>
                              {team.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="p-4 rounded-lg border bg-amber-50/50 border-amber-200">
                        <div className="flex flex-col gap-2">
                          <p className="text-sm text-amber-800">
                            You don't have any teams that you've created.
                          </p>
                          <p className="text-xs text-amber-700">
                            To use team scheduling, first create a team in the Teams section.
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-1 w-fit"
                            onClick={() => window.open('/teams', '_blank')}
                          >
                            Create a Team
                          </Button>
                        </div>
                      </div>
                    )}

                    <p className="text-xs text-muted-foreground">
                      When team scheduling is enabled, appointments will be automatically assigned to team
                      members in a round-robin fashion.
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Note: Only teams you've created are available for selection.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Google Calendar Sync</Label>
              <GoogleCalendarSyncButton
                onSync={(availabilitySettings) =>
                  onUpdate(element.id, {
                    calendarConfig: {
                      duration: element.calendarConfig?.duration || 30,
                      description: element.calendarConfig?.description || '',
                      locationType: element.calendarConfig?.locationType,
                      locationValue: element.calendarConfig?.locationValue,
                      ...availabilitySettings,
                    },
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Outlook Calendar Sync</Label>
              <OutlookCalendarSyncButton
                onSync={(availabilitySettings) =>
                  onUpdate(element.id, {
                    calendarConfig: {
                      duration: element.calendarConfig?.duration || 30,
                      description: element.calendarConfig?.description || '',
                      locationType: element.calendarConfig?.locationType,
                      locationValue: element.calendarConfig?.locationValue,
                      ...availabilitySettings,
                    },
                  })
                }
              />
            </div>
          </div>
        ) : null}

        {element.type === 'multipleChoice' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium cursor-pointer">Required Field</Label>
                <p className="text-sm text-muted-foreground">Make this field mandatory</p>
              </div>
              <Switch
                checked={element.required}
                onCheckedChange={(checked) => onUpdate(element.id, { required: checked })}
              />
            </div>

            <Label className="text-sm font-medium">Options</Label>
            <div className="space-y-3">
              {element.options?.map((option: string, index: number) => (
                <div key={index} className="group flex gap-2">
                  <Input
                    value={option}
                    onChange={(e) => {
                      const newOptions = [...(element.options || [])];
                      newOptions[index] = e.target.value;
                      onUpdate(element.id, { options: newOptions });
                    }}
                    className="bg-background transition-colors"
                    placeholder={`Option ${index + 1}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const newOptions = (element.options || []).filter(
                        (_: string, i: number) => i !== index,
                      );
                      onUpdate(element.id, { options: newOptions });
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const newOptions = [
                  ...(element.options || []),
                  `Option ${(element.options || []).length + 1}`,
                ];
                onUpdate(element.id, { options: newOptions });
              }}
              className="w-full"
            >
              Add Option
            </Button>
          </div>
        )}

        {element.type === 'select' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium cursor-pointer">Required Field</Label>
                <p className="text-sm text-muted-foreground">Make this field mandatory</p>
              </div>
              <Switch
                checked={element.required}
                onCheckedChange={(checked) => onUpdate(element.id, { required: checked })}
              />
            </div>

            <Label className="text-sm font-medium">Dropdown Options</Label>
            <div className="space-y-3">
              {element.options?.map((option: string, index: number) => (
                <div key={index} className="group flex gap-2">
                  <Input
                    value={option}
                    onChange={(e) => {
                      const newOptions = [...(element.options || [])];
                      newOptions[index] = e.target.value;
                      onUpdate(element.id, { options: newOptions });
                    }}
                    className="bg-background transition-colors"
                    placeholder={`Option ${index + 1}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    type="button"
                    onClick={() => {
                      const newOptions = (element.options || []).filter(
                        (_: string, i: number) => i !== index,
                      );
                      onUpdate(element.id, { options: newOptions });
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => {
                const newOptions = [
                  ...(element.options || []),
                  `Option ${(element.options || []).length + 1}`,
                ];
                onUpdate(element.id, { options: newOptions });
              }}
              className="w-full"
            >
              Add Option
            </Button>
          </div>
        )}

        {element.type === 'address' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium cursor-pointer">Required Field</Label>
                <p className="text-sm text-muted-foreground">Make this field mandatory</p>
              </div>
              <Switch
                checked={element.required}
                onCheckedChange={(checked) => onUpdate(element.id, { required: checked })}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium cursor-pointer">Additional Street Line</Label>
                <p className="text-sm text-muted-foreground">Show a second street address field</p>
              </div>
              <Switch
                checked={element.addressConfig?.showStreet2 || false}
                onCheckedChange={(checked) =>
                  onUpdate(element.id, {
                    addressConfig: {
                      ...element.addressConfig,
                      showStreet2: checked,
                    },
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium cursor-pointer">Require State/Province</Label>
                <p className="text-sm text-muted-foreground">Make state/province field required</p>
              </div>
              <Switch
                checked={element.addressConfig?.requireState || false}
                onCheckedChange={(checked) =>
                  onUpdate(element.id, {
                    addressConfig: {
                      ...element.addressConfig,
                      requireState: checked,
                    },
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium cursor-pointer">Require ZIP/Postal Code</Label>
                <p className="text-sm text-muted-foreground">Make ZIP/postal code field required</p>
              </div>
              <Switch
                checked={element.addressConfig?.requireZip || false}
                onCheckedChange={(checked) =>
                  onUpdate(element.id, {
                    addressConfig: {
                      ...element.addressConfig,
                      requireZip: checked,
                    },
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium cursor-pointer">Require Country</Label>
                <p className="text-sm text-muted-foreground">Show and require country field</p>
              </div>
              <Switch
                checked={element.addressConfig?.requireCountry || false}
                onCheckedChange={(checked) =>
                  onUpdate(element.id, {
                    addressConfig: {
                      ...element.addressConfig,
                      requireCountry: checked,
                    },
                  })
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
