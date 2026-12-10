using DAL.Enums;
using Newtonsoft.Json;

namespace linguaflux.Server.Converters
{
    public class NullableStringToEnumConverter : JsonConverter
    {
        public override bool CanConvert(Type objectType)
        {
            var t = Nullable.GetUnderlyingType(objectType) ?? objectType;
            return t == typeof(Languages);
        }

        public override object? ReadJson(
            JsonReader reader, Type objectType, object existingValue, JsonSerializer serializer)
        {
            var value = reader.Value?.ToString();
            if (string.IsNullOrWhiteSpace(value))
                return null;

            if (Enum.TryParse<Languages>(value, true, out var result))
                return result;
                
            throw new JsonSerializationException($"Cannot convert '{value}' to {nameof(Languages)}");
        }

        public override void WriteJson(JsonWriter writer, object? value, JsonSerializer serializer)
        {
            if (value == null) writer.WriteNull();
            else writer.WriteValue(value.ToString());
        }
    }
}