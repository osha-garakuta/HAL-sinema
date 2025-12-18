
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = "https://apurlggmondqptctloeq.supabase.co";
const supabaseKey = "sb_secret_8S5YpOTTNun7e9cu2d2SaQ_3ViNiIQG"; // Service Role Key

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
    console.log("Fetching schema...");
    const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .limit(1);

    if (error) {
        console.error("Error:", error);
    } else {
        // Check if we got any data
        if (data && data.length > 0) {
            console.log("Keys:", Object.keys(data[0]));
        } else {
            // If no data, we can't infer keys easily. Try inserting a dummy with minimal fields to see error?
            // Or just log that table works but empty.
            console.log("Table exists but is empty. Cannot infer keys from data.");
        }
    }
}

checkSchema();
