import React, { useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button, Stack,
  Grid, Divider, Alert, CircularProgress, Autocomplete, Chip,
  Paper, InputAdornment, Collapse,
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { transactionsApi, propertiesApi } from '@/api';
import { PropertyDetail } from '@/types';
import { useDebounce } from '@/hooks/useDebounce';

const schema = z.object({
  propertyAddress: z.string().min(5, 'Enter a valid property address'),
  buyerName: z.string().min(2, 'Buyer name is required'),
  buyerEmail: z.string().email('Enter a valid email'),
  sellerAgentEmail: z.string().email('Enter a valid email').optional().or(z.literal('')),
});
type FormData = z.infer<typeof schema>;

// ─── Property Info Panel ──────────────────────────────────────────────────────

const PropertyInfoPanel: React.FC<{ property: PropertyDetail }> = ({ property }) => (
  <Paper
    variant="outlined"
    sx={{
      p: 2.5, borderRadius: 2,
      borderColor: 'success.light',
      bgcolor: 'rgba(46,125,82,0.04)',
    }}
  >
    <Stack direction="row" alignItems="center" gap={1} mb={2}>
      <CheckCircleIcon color="success" fontSize="small" />
      <Typography variant="h6" color="success.main">Property Found</Typography>
    </Stack>
    <Grid container spacing={2}>
      {[
        { label: 'Property Address', value: property.address },
        { label: 'Listing Price',    value: `$${property.listingPrice.toLocaleString()}` },
        { label: 'Seller Name',      value: property.sellerName },
        { label: 'Seller Email',     value: property.sellerEmail },
        { label: 'Seller Agent',     value: property.sellerAgentName },
        { label: 'Seller Agent Email', value: property.sellerAgentEmail },
      ].map(({ label, value }) => (
        <Grid item xs={12} sm={6} key={label}>
          <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em">
            {label}
          </Typography>
          <Typography variant="body2" fontWeight={500} mt={0.25}>{value}</Typography>
        </Grid>
      ))}
      {property.propertyDetails && (
        <Grid item xs={12}>
          <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em">
            Property Details
          </Typography>
          <Typography variant="body2" mt={0.25}>{property.propertyDetails}</Typography>
        </Grid>
      )}
      {property.disclosureDocuments?.length > 0 && (
        <Grid item xs={12}>
          <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing="0.06em">
            Seller Disclosure Documents
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={0.5} mt={0.5}>
            {property.disclosureDocuments.map((doc) => (
              <Chip key={doc} label={doc} size="small" variant="outlined" />
            ))}
          </Stack>
        </Grid>
      )}
    </Grid>
  </Paper>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

const CreateTransactionPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [addressInput, setAddressInput] = useState('');
  const [selectedProperty, setSelectedProperty] = useState<PropertyDetail | null>(null);
  const debouncedAddress = useDebounce(addressInput, 400);

  const { data: propertySuggestions = [], isFetching: searchingProps } = useQuery({
    queryKey: ['properties', 'search', debouncedAddress],
    queryFn: () => propertiesApi.search(debouncedAddress),
    enabled: debouncedAddress.length >= 3,
  });

  const { control, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { propertyAddress: '', buyerName: '', buyerEmail: '', sellerAgentEmail: '' },
  });

  const createMutation = useMutation({
    mutationFn: transactionsApi.create,
    onSuccess: (tx) => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      navigate(`/transactions/${tx.id}`);
    },
  });

  const handlePropertySelect = useCallback((property: PropertyDetail | null) => {
    setSelectedProperty(property);
    if (property) {
      setValue('propertyAddress', property.address, { shouldValidate: true });
      setValue('sellerAgentEmail', property.sellerAgentEmail, { shouldValidate: true });
    }
  }, [setValue]);

  const onSubmit = async (data: FormData) => {
    await createMutation.mutateAsync({
      propertyAddress: data.propertyAddress,
      buyerName: data.buyerName,
      buyerEmail: data.buyerEmail,
      sellerAgentEmail: data.sellerAgentEmail || undefined,
    });
  };

  return (
    <Box maxWidth={860} mx="auto">
      <Stack direction="row" alignItems="center" gap={1} mb={1}>
        <HomeIcon color="primary" />
        <Typography variant="h2">New Purchase Contract</Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Enter property and buyer details to initiate a new transaction.
      </Typography>

      {createMutation.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {(createMutation.error as any)?.response?.data?.message ?? 'Failed to create transaction.'}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Grid container spacing={3}>
          {/* Property Search */}
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" gap={1} mb={2.5}>
                  <HomeIcon color="primary" fontSize="small" />
                  <Typography variant="h5">Property Information</Typography>
                </Stack>

                <Controller
                  name="propertyAddress"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
                      freeSolo
                      options={propertySuggestions}
                      getOptionLabel={(opt) => typeof opt === 'string' ? opt : opt.address}
                      loading={searchingProps}
                      onInputChange={(_, value) => {
                        setAddressInput(value);
                        field.onChange(value);
                        if (!value) setSelectedProperty(null);
                      }}
                      onChange={(_, value) => {
                        if (value && typeof value !== 'string') {
                          handlePropertySelect(value);
                        }
                      }}
                      renderOption={(props, option) => (
                        <Box component="li" {...props} key={option.id}>
                          <Stack>
                            <Typography variant="body2" fontWeight={600}>{option.address}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              ${option.listingPrice.toLocaleString()} · Seller: {option.sellerName}
                            </Typography>
                          </Stack>
                        </Box>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Property Address *"
                          error={!!errors.propertyAddress}
                          helperText={errors.propertyAddress?.message ?? 'Start typing to search available properties'}
                          InputProps={{
                            ...params.InputProps,
                            startAdornment: (
                              <InputAdornment position="start">
                                <HomeIcon fontSize="small" color="action" />
                              </InputAdornment>
                            ),
                            endAdornment: (
                              <>
                                {searchingProps && <CircularProgress size={16} />}
                                {params.InputProps.endAdornment}
                              </>
                            ),
                          }}
                        />
                      )}
                    />
                  )}
                />

                <Collapse in={!!selectedProperty} sx={{ mt: 2 }}>
                  {selectedProperty && <PropertyInfoPanel property={selectedProperty} />}
                </Collapse>

                {!selectedProperty && addressInput.length >= 3 && propertySuggestions.length === 0 && !searchingProps && (
                  <Alert severity="info" icon={<InfoOutlinedIcon />} sx={{ mt: 1.5 }}>
                    No properties found for this address. You may still proceed with manual entry.
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Buyer Details */}
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" gap={1} mb={2.5}>
                  <PersonIcon color="primary" fontSize="small" />
                  <Typography variant="h5">Buyer Details</Typography>
                </Stack>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="buyerName"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Buyer Full Name *"
                          fullWidth
                          error={!!errors.buyerName}
                          helperText={errors.buyerName?.message}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <PersonIcon fontSize="small" color="action" />
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="buyerEmail"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Buyer Email *"
                          type="email"
                          fullWidth
                          error={!!errors.buyerEmail}
                          helperText={errors.buyerEmail?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="sellerAgentEmail"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Seller Agent Email"
                          type="email"
                          fullWidth
                          error={!!errors.sellerAgentEmail}
                          helperText={errors.sellerAgentEmail?.message ?? 'Pre-filled from property data if available'}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Submit */}
          <Grid item xs={12}>
            <Divider sx={{ mb: 2 }} />
            <Stack direction="row" justifyContent="flex-end" gap={2}>
              <Button variant="outlined" onClick={() => navigate('/transactions')}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting || createMutation.isPending}
                startIcon={
                  (isSubmitting || createMutation.isPending)
                    ? <CircularProgress size={16} color="inherit" />
                    : <HomeIcon />
                }
                sx={{ minWidth: 180 }}
              >
                {createMutation.isPending ? 'Creating…' : 'Create Transaction'}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default CreateTransactionPage;
