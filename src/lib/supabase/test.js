import { supabase } from './client';

export async function testSupabaseCRUD() {
  console.log('🔄 Starting Supabase CRUD test...');

  try {
    // Test CREATE
    console.log('📝 Testing CREATE...');
    const { data: theme, error: createError } = await supabase
      .from('themes')
      .insert([{
        name: 'Test Theme',
        description: 'Test Description',
        image_url: 'https://example.com/image.jpg'
      }])
      .select()
      .single();

    if (createError) throw createError;
    console.log('✅ CREATE successful:', theme);

    // Test READ
    console.log('📖 Testing READ...');
    const { data: readTheme, error: readError } = await supabase
      .from('themes')
      .select('*')
      .eq('id', theme.id)
      .single();

    if (readError) throw readError;
    console.log('✅ READ successful:', readTheme);

    // Test UPDATE
    console.log('📝 Testing UPDATE...');
    const { data: updatedTheme, error: updateError } = await supabase
      .from('themes')
      .update({ description: 'Updated Description' })
      .eq('id', theme.id)
      .select()
      .single();

    if (updateError) throw updateError;
    console.log('✅ UPDATE successful:', updatedTheme);

    // Test DELETE
    console.log('🗑️ Testing DELETE...');
    const { error: deleteError } = await supabase
      .from('themes')
      .delete()
      .eq('id', theme.id);

    if (deleteError) throw deleteError;
    console.log('✅ DELETE successful');

    console.log('✅ All CRUD operations completed successfully!');
    return true;
  } catch (error) {
    console.error('❌ CRUD test failed:', error);
    throw error;
  }
}